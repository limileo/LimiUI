import { mkdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const dest = resolve('build/cli');
mkdirSync(dest, {recursive: true});
const [pack] = JSON.parse(execFileSync('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', dest],
  { cwd: 'packages/create-limiui', encoding: 'utf8' }));
assert.equal(pack.name, 'create-limiui');
assert.deepEqual(pack.files.map(item => item.path).sort(), [
  'LICENSE', 'README.md', 'index.mjs', 'package.json', 'project.mjs',
  'templates/App.tsx', 'templates/Dashboard.tsx', 'templates/Welcome.tsx', 'templates/Workspace.tsx',
  'templates/limiui-instructions.md', 'templates/styles.css', 'templates/workspace.css',
].sort());
assert.ok(pack.files.find(file => file.path === 'index.mjs').mode & 0o111);
const bytes = readFileSync(resolve(dest, pack.filename));
assert.equal(pack.integrity, 'sha512-' + createHash('sha512').update(bytes).digest('base64'));
console.log(pack.filename, bytes.length, 'bytes', pack.integrity);
