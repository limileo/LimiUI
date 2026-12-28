// Create the same standalone projects used by the consumer build checks.
import { access, copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const [host, destination, mode, ...extra] = process.argv.slice(2);
if (!['vite', 'next'].includes(host) || !destination || (mode && mode !== '--offline') || extra.length) {
  throw Error('Usage: npm run example -- <vite|next> <new-directory> [--offline]');
}

const { version } = JSON.parse(await readFile('ui/package.json', 'utf8'));
const tarball = 'limiui-' + version + '.tgz';
const vite = host === 'vite';
const react = vite ? '19.1.0' : '19.2.7';
const source = 'build/ui/' + tarball;
const offline = mode === '--offline';
if (offline) {
  try {
    await access(source);
  } catch {
    throw Error('Run npm run build first. Missing ' + source);
  }
}
const files = vite ? ['index.html', 'main.jsx'] : ['app/layout.jsx', 'app/page.jsx'];

// Refuse to merge into an existing application, even on a second run.
try {
  await mkdir(destination);
} catch (error) {
  if (error.code === 'EEXIST') throw Error('Choose a new directory. Destination exists: ' + destination);
  throw error;
}
if (!vite) await mkdir(join(destination, 'app'));
for (const file of files) await copyFile('docs/examples/' + host + '/' + file, join(destination, file));
for (const file of ['Demo.jsx', 'theme.css']) await copyFile('docs/examples/' + file, join(destination, file));
if (offline) await copyFile(source, join(destination, tarball));
await writeFile(join(destination, 'package.json'), JSON.stringify({
  name: 'limiui-' + host + '-example', private: true, type: 'module',
  scripts: { dev: vite ? 'vite' : 'next dev', build: host + ' build' },
  dependencies: { react, 'react-dom': react, limiui: offline ? 'file:./' + tarball : version, [host]: vite ? '7.3.8' : '16.4.5' },
}, null, 2) + '\n');
console.log('Created', destination, '· run npm install and npm run dev there.');
