// Compare the browser entry and individual public imports under a fixed esbuild configuration.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';

const read = file => readFile(new URL('../build/ui/' + file, import.meta.url));
const sizes = [];
function measure(name, bytes, limit) {
  const gzip = gzipSync(bytes).byteLength;
  sizes.push({ name, bytes: bytes.byteLength, gzip, limit });
}

const script = await read('site/assets/site.js');
measure('site.js', script, 425000);
measure('site.css', await read('site/assets/site.css'), 60000);
measure('play-editor.js', await read('site/assets/play-editor.js'), 160000);
measure('play-frame.html', await read('site/assets/play-frame.html'), 300000);
assert.ok((script.toString().match(/data:image\/png;base64,/g) || []).length <= 1,
  'Use one shared avatar for all previews');

for (const [symbol, module, budget] of [
  ['Button', 'index', 2000],
  ['DatePicker', 'index', 18000],
  ['LineChart', 'index', 13000],
  ['Icon', 'icons', 6000],
  ['AIComposer', 'blocks', 35000],
]) {
  const { outputFiles } = await build({
    stdin: {
      contents: 'import { ' + symbol + ' } from "./build/ui/package/' + module + '.js"; console.log(' + symbol + ')',
      resolveDir: process.cwd(),
    },
    format: 'esm', bundle: true, minify: true, write: false, charset: 'utf8',
    external: ['react', 'react-dom'],
  });
  measure(symbol, outputFiles[0].contents, budget);
}
console.table(sizes);
for (const { name, gzip, limit } of sizes) {
  assert.ok(gzip <= limit, name + ' exceeds the compressed size budget by ' + (gzip - limit) + ' bytes');
}
