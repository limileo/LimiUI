import { build } from 'esbuild';
import { brandDefines, favicon } from './brand.mjs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const mode = (await readFile('mode.txt', 'utf8')).trim();
if (!['research','chat'].includes(mode)) throw Error('Invalid template.');
const name = mode === 'research' ? 'InterviewDesk' : 'ChatStarter';
await mkdir('public', { recursive: true });
await build({ entryPoints: ['engine.ts'], bundle: true, outfile: 'engine.mjs', format: 'esm', platform: 'node' });
await build({
  stdin: {
    contents: `import { createRoot } from 'react-dom/client';
import { LimiProvider } from 'limiui';
import { siteLocale } from './language';
import { ${name} } from './${mode === 'research' ? 'interviews' : 'chat'}';
import 'limiui/styles.css';
${mode === 'research' ? "import 'limiui/blocks.css';" : ''}
import './app.css';
let theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
try { theme = localStorage.getItem('limiui:theme') || theme; } catch {}
document.documentElement.dataset.theme = theme;
document.documentElement.lang = siteLocale;
document.title = siteLocale === 'en-US' ? '${mode === 'research' ? 'Research' : 'Chat'} · LimiUI' : document.title;
createRoot(document.getElementById('root')).render(<LimiProvider locale={siteLocale}><${name} /></LimiProvider>);`,
    resolveDir: process.cwd(), loader: 'tsx',
  },
  bundle: true, outfile: 'public/app.js', jsx: 'automatic', format: 'esm',
  minify: true, target: 'es2020', define: { ...brandDefines, 'process.env.NODE_ENV': '"production"' },
});
await writeFile('public/index.html', `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
${favicon}
<meta name="viewport" content="width=device-width, initial-scale=1"><title>LimiUI · ${mode === 'research' ? '资料研究' : '对话助手'}</title>
<style>body{margin:0}html[data-theme=dark]{color-scheme:dark}</style><link rel="stylesheet" href="/app.css"></head>
<body><div id="root"></div><script type="module" src="/app.js"></script></body></html>`);
