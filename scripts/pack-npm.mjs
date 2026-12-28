// Stage only the built library. Packaging never changes a source manifest or publishes anything.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { checksum } from './checksum.mjs';

const json = async path => JSON.parse(await readFile(path, 'utf8'));
const root = await json('package.json');
const source = await json('ui/package.json');
const built = 'build/ui/package';
const dest = resolve('build/npm');
const registry = 'https://registry.npmjs.org/';
assert.equal(root.private, true);
assert.equal(source.private, true);
assert.equal(source.name, 'limiui');
assert.equal(source.version, root.version);
assert.deepEqual(await json(join(built, 'package.json')), source);
assert.ok(!source.scripts && !source.bin);

const temp = await mkdtemp(join(tmpdir(), 'limiui-npm-'));
try {
  const stage = join(temp, 'package');
  await cp(built, stage, { recursive: true });
  const pkg = { ...source, publishConfig: { access: 'public', registry } };
  delete pkg.private;
  await writeFile(join(stage, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');

  // npm renders the README outside the repository, where relative document links break.
  const repo = pkg.repository.url.replace(/^git\+/, '').replace(/\.git$/, '');
  for (const file of ['README.md', 'README.en.md']) {
    const path = join(stage, file);
    const manual = await readFile(path, 'utf8');
    const online = manual.replace(/\]\(([\w.-]+\.md)\)/g, '](' + repo + '/blob/main/' + pkg.repository.directory + '/$1)');
    assert.doesNotMatch(online, /https?:\/\/(?:127\.0\.0\.1|localhost)\b/);
    await writeFile(path, online);
  }

  const [packed] = JSON.parse(execFileSync('npm', ['pack', '--ignore-scripts', '--offline',
    '--pack-destination', temp, '--json'], { cwd: stage, encoding: 'utf8' }));
  const filename = pkg.name + '-' + pkg.version + '.tgz';
  assert.equal(packed.filename, filename);
  const paths = new Set(packed.files.map(file => file.path));
  for (const file of ['LICENSE', 'README.md', 'README.en.md', 'THIRD_PARTY_NOTICES.md', 'package.json']) {
    assert.ok(paths.has(file), file);
  }
  for (const value of Object.values(pkg.exports)) {
    for (const entry of typeof value === 'string' ? [value] : Object.values(value)) {
      const path = entry.slice(2);
      assert.ok(path.includes('*') ? [...paths].some(file => file.startsWith(path.split('*')[0]) && file.endsWith('.svg'))
        : paths.has(path), entry);
    }
  }
  const archive = await readFile(join(temp, filename));
  await mkdir(dest, { recursive: true });
  await writeFile(join(dest, filename), archive);
  await writeFile(join(dest, 'manifest.json'), JSON.stringify({
    name: pkg.name, version: pkg.version, filename, registry, integrity: packed.integrity,
    sha256: checksum(archive), bytes: archive.length, files: [...paths].sort(),
  }, null, 2) + '\n');
  console.log('build/npm/' + filename, paths.size, 'files', checksum(archive));
} finally {
  await rm(temp, { recursive: true, force: true });
}
