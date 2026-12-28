import { readFile } from 'node:fs/promises';
import { sitePaths } from './site-url.mjs';
import { fileURLToPath } from 'node:url';
import { createApp } from '../build/ui/kits/chat/server.mjs';

// The documentation server only uses the local demo and never reads provider credentials.
const dir = fileURLToPath(new URL('../build/ui/site/', import.meta.url));
const port = Number(process.env.PORT || 3101);
const html = await readFile(dir + 'index.html', 'utf8');
const { base } = sitePaths(html.match(/\bdata-base="([^"]*)"/)?.[1]);
createApp({ dir, staticBase: base }).listen(port, '127.0.0.1', () => {
  console.log('LimiUI 组件库 http://127.0.0.1:' + port + base + '/');
});
