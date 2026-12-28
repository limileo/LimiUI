import { build } from 'esbuild';
import { brandDefines, favicon } from './brand.mjs';
import { writeFile } from 'node:fs/promises';

const { outputFiles } = await build({
  entryPoints: ['main.tsx'],
  bundle: true,
  write: false,
  minify: true,
  jsx: 'automatic',
  target: 'es2020',
  outfile: 'workflow.js',
  charset: 'utf8',
  define: { ...brandDefines, 'process.env.NODE_ENV': '"production"' },
});
const css = outputFiles.find((f) => f.path.endsWith('.css')).text;
const js = outputFiles.find((f) => f.path.endsWith('.js')).text.replaceAll('</script', '<\\/script');
await writeFile(
  'index.html',
  '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">' +
    favicon +
    '<meta name="viewport" content="width=device-width, initial-scale=1"><title>LimiUI AI 工作流</title>' +
    '<style>body{margin:0}html[data-theme=dark]{color-scheme:dark}' +
    css +
    '</style></head>' +
    '<body><div id="root"></div><script>' +
    js +
    '</script></body></html>',
);
