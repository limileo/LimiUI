import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { build } from 'esbuild';

// These two bundles are fetched only on the hosted Playground route.
export async function buildPlayground({ alias, target, writeAsset, avatarPhoto }) {
  const packages = new Set();
  async function bundle(entry, format) {
    const result = await build({
      entryPoints: ['ui/live/' + entry], alias, bundle: true, format, target: 'es2020',
      minify: true, jsx: 'automatic', charset: 'utf8', write: false, metafile: true,
      define: { 'process.env.NODE_ENV': '"production"', UI_AVATAR_PHOTO: JSON.stringify(avatarPhoto) },
    });
    for (const file of Object.keys(result.metafile.inputs)) {
      const root = file.match(/^(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//);
      if (root) packages.add(root[1]);
    }
    return result.outputFiles[0].text;
  }
  const editor = await bundle('editor.ts', 'esm');
  const script = (await bundle('frame.tsx', 'iife')).replace(/<\/script/gi, '<\\/script');
  const hash = createHash('sha256').update(script).digest('base64');
  const styles = await Promise.all([target + '/styles.css', target + '/blocks.css', 'ui/live/frame.css']
    .map(file => readFile(file, 'utf8')));
  const policy = [
    "default-src 'none'", "base-uri 'none'", "form-action 'none'",
    "script-src 'sha256-" + hash + "' 'unsafe-eval'", "style-src 'unsafe-inline'", "img-src data: blob:",
  ].join('; ');
  const html = '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta http-equiv="Content-Security-Policy" content="' + policy + '">' +
    '<meta name="referrer" content="no-referrer"><title>LimiUI Preview</title><style>' +
    styles.join('\n') + '</style></head><body><div id="example"></div><script>' + script + '</script></body></html>';
  const notices = await Promise.all([...packages].sort().map(async dir => {
    const file = (await readdir(dir)).find(name => /^licen[cs]e(?:\.md|\.txt)?$/i.test(name));
    if (!file) throw Error('Review license for ' + dir);
    return dir.split('node_modules/').pop() + '\n\n' + await readFile(dir + '/' + file, 'utf8');
  }));
  return {
    editor: await writeAsset('play-editor.js', editor),
    frame: await writeAsset('play-frame.html', html),
    notices: await writeAsset('play-licenses.txt', notices.join('\n\n')),
  };
}
