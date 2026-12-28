import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { unzipSync, zipSync } from 'fflate';
import { checksum } from './checksum.mjs';
import { sitePaths } from './site-url.mjs';

const json = path => JSON.parse(readFileSync(path, 'utf8'));
const root = json('package.json');
const { version, homepage } = root;
const lock = json('package-lock.json');
const out = 'build/ui/';
const manifest = json(out + 'manifest.json');
const { base, path: route } = sitePaths(process.env.LIMI_BASE_PATH);
assert.equal(homepage, 'https://ui.limi.art');
for (const pkg of [root, json('ui/package.json'), json(out + 'package/package.json')]) {
  assert.equal(pkg.version, version);
  assert.equal(pkg.private, true, 'Review npm distribution separately');
  assert.equal(pkg.homepage, homepage);
}
for (const item of [lock, lock.packages[''], manifest]) assert.equal(item.version, version);
for (const file of ['README.md', 'README.zh-CN.md', 'ui/README.md', 'ui/README.en.md']) {
  const text = readFileSync(file, 'utf8');
  assert.ok(text.includes('npm install limiui\n'), file);
  assert.ok(text.includes('npx create-limiui@latest'), file);
  if (file.startsWith('ui/')) assert.ok(text.includes('npm install ./limiui-' + version + '.tgz'), file);
  assert.ok(text.includes(homepage), file);
}

// Use the actual candidate tree, including untracked files in a new repository.
// Extracted source archives have no Git metadata. Never read a parent repo.
function inventory(dir = '') {
  return readdirSync(dir || '.', { withFileTypes: true }).flatMap(entry => {
    if (['node_modules', 'build', 'coverage', 'dist', '.DS_Store', '.git'].includes(entry.name)) return [];
    const path = dir + entry.name;
    return entry.isDirectory() ? inventory(path + '/') : [path];
  });
}
const files = existsSync('.git')
  ? execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' }).split('\0').filter(Boolean)
  : inventory();
const required = ['README.md', 'README.zh-CN.md', 'LICENSE', 'THIRD_PARTY_NOTICES.md', 'SECURITY.md',
  'CONTRIBUTING.md', 'CODE_OF_CONDUCT.md', 'docs/assets/limiui-zh.png', 'docs/assets/limiui-en.png',
  '.github/workflows/ci.yml', 'package-lock.json', 'src/components/ui/index.ts'];
for (const file of required) assert.ok(files.includes(file), 'Missing source file ' + file);

const forbidden = /(^|\/)(?:\.env(?:\..*)?|\.npmrc|node_modules|\.git|\.DS_Store|private|id_rsa|id_ed25519|.*\.(?:key|pem|p12|pfx|log|tsbuildinfo))(?:\/|$)/i;
const secrets = /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----|(?:gh[pousr]_|github_pat_|npm_|sk-(?:proj-)?)[a-zA-Z0-9_-]{30,}|\/(?:Users|home)\/[^/\s]+\/(?:Desktop|Documents|\.ssh)\//;
function inspect(path, bytes) {
  assert.ok(!forbidden.test(path) && !path.startsWith('/') && !path.split('/').includes('..'), 'Unexpected path ' + path);
  if (/\.(?:tsx?|js|mjs|html|md|json|css|ya?ml|jsx|svg|txt)$/i.test(path)) {
    assert.ok(!secrets.test(bytes.toString()), 'Review sensitive content in ' + path);
  }
}
const source = {};
for (const file of files) {
  assert.ok(lstatSync(file).isFile(), 'Expected a regular file ' + file);
  const bytes = readFileSync(file);
  inspect(file, bytes);
  source['LimiUI/' + file] = bytes;
}
for (const file of inventory(out + 'package/')) inspect(file, readFileSync(file));

const names = new Set(manifest.artifacts.map(item => item.path));
assert.equal(names.size, manifest.artifacts.length);
const bundles = ['illustrations', 'file-icons', 'chat-starter', 'interviews', 'dashboard', 'workflow', 'sites', 'site'];
assert.deepEqual(names, new Set([
  'index.html', 'limiui-' + version + '.tgz',
  ...bundles.map(name => 'limiui-' + name + '-' + version + '.zip'),
]));
for (const item of manifest.artifacts) {
  assert.match(item.path, /^[a-z0-9][a-z0-9.-]+$/i);
  const data = readFileSync(out + item.path);
  assert.equal(item.version, version);
  assert.equal(item.bytes, data.length, item.path);
  assert.equal(item.sha256, checksum(data), item.path);
  if (item.path.endsWith('.zip')) {
    for (const [path, bytes] of Object.entries(unzipSync(data))) inspect(path, Buffer.from(bytes));
  } else inspect(item.path, data);
}
const site = out + 'site/';
for (const file of ['README.md', 'README.en.md']) {
  const source = readFileSync('ui/' + file, 'utf8');
  assert.equal(readFileSync(out + 'package/' + file, 'utf8'), source);
  assert.doesNotMatch(source, /https?:\/\/(?:127\.0\.0\.1|localhost)\b/);
  const served = readFileSync(site + file, 'utf8');
  assert.doesNotMatch(served, /127\.0\.0\.1:3101/);
  for (const [, link] of served.matchAll(/\]\((\/[^)?]+)/g)) {
    assert.ok(link.startsWith(route('/')), link);
    const target = site + link.slice(base.length + 1);
    assert.ok(existsSync(target + '/index.html') || (link.startsWith(route('/downloads/')) && existsSync(target)), link);
  }
}
const assetUrls = ['site.js', 'site.css'].map(name =>
  route('/assets/' + name) + '?v=' + checksum(readFileSync(site + 'assets/' + name)).slice(0, 12));
for (const page of inventory(site).filter(file => file.endsWith('/index.html'))) {
  const html = readFileSync(page, 'utf8');
  assert.ok(html.includes('data-base="' + base + '"'), page);
  for (const url of assetUrls) assert.ok(html.includes('"' + url + '"'), page);
  assert.ok(html.includes('rel="canonical" href="' + homepage + '/'), page);
}
const aiIndex = readFileSync(site + 'llms.txt', 'utf8');
const aiFull = readFileSync(site + 'llms-full.txt', 'utf8');
for (const [, link] of aiIndex.matchAll(/\]\((\/[^)?]+)/g)) {
  assert.ok(link.startsWith(route('/')), link);
  const target = site + link.slice(base.length + 1);
  assert.ok(existsSync(target) || existsSync(target + '/index.html'), link);
}
for (const { id, path, example } of json(site + 'catalog.json').demos) {
  const reference = readFileSync(site + path.slice(base.length + 1) + '.md', 'utf8');
  assert.ok(aiIndex.includes('](' + path + '.txt)'), path);
  assert.equal(readFileSync(site + path.slice(base.length + 1) + '.txt', 'utf8'), '\uFEFF' + reference);
  assert.ok(reference.includes(example.trimEnd()) && aiFull.includes(reference), path);
  assert.ok(reference.includes(homepage + route('/playground/?example=') + encodeURIComponent(id)), id);
  const key = id.replace(/^recipes\//, '');
  const file = (key.startsWith('blocks/') ? 'ui/' : 'ui/examples/') + key + '.tsx';
  assert.equal(json(site + 'assets/examples/' + key + '.json'), readFileSync(file, 'utf8'), file);
  assert.ok(path.startsWith(route('/')), path);
  assert.ok(existsSync(site + path.slice(base.length + 1) + '/index.html'), path);
}
for (const name of readdirSync(out + 'package/illustrations')) {
  assert.ok(readFileSync(site + 'assets/illustrations/' + name).equals(readFileSync(out + 'package/illustrations/' + name)), name);
}
for (const asset of json(site + 'downloads.json')) {
  assert.ok(asset.path.startsWith(route('/downloads/')), asset.path);
  const file = asset.path.slice(base.length + 1);
  assert.ok(names.has(file.slice('downloads/'.length)), file);
  assert.equal(checksum(readFileSync(site + file)), asset.sha256, file);
}
console.log('Verified', version, '·', files.length, 'source files ·', names.size, 'artifacts · base', base || '/');
if (process.argv.includes('--archive')) {
  const path = 'build/LimiUI-' + version + '-source.zip';
  const data = zipSync(source);
  const unpacked = unzipSync(data);
  assert.deepEqual(Object.keys(unpacked).sort(), Object.keys(source).sort());
  for (const [name, bytes] of Object.entries(unpacked)) assert.ok(source[name].equals(bytes), name);
  writeFileSync(path, data);
  console.log(path, checksum(data));
}
