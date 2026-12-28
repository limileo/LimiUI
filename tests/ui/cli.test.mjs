import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const cli = resolve('packages/create-limiui/index.mjs');
const read = file => readFileSync(file, 'utf8');
const manifest = file => JSON.parse(read(file));
const version = manifest('ui/package.json').version;
function setup(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'create-limiui-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], { cwd, encoding: 'utf8', timeout: 5000 });
  return { cwd, run };
}

test('CLI defaults to an isolated npm app with no assistant files or implicit install', t => {
  const { cwd, run } = setup(t);
  assert.equal(run('--version').stdout.trim(), manifest('packages/create-limiui/package.json').version);
  assert.match(run('--help').stdout, /--framework/);
  const result = run('--yes');
  assert.equal(result.status, 0, result.stderr);
  const app = join(cwd, 'my-limiui-app');
  const pkg = manifest(join(app, 'package.json'));
  assert.equal(pkg.private, true);
  assert.match(pkg.dependencies.limiui, /^\d+\.\d+\.\d+$/);
  assert.equal(pkg.scripts.dev, 'vite');
  assert.match(read(join(app, 'index.html')), /lang="en-US"/);
  assert.ok(existsSync(join(app, 'Welcome.tsx')));
  for (const path of ['AGENTS.md', 'CLAUDE.md', '.cursor', 'node_modules', 'package-lock.json']) {
    assert.ok(!existsSync(join(app, path)), path);
  }
});

test('CLI rejects invalid values, existing directories and symlinks without writing files', t => {
  const { cwd, run } = setup(t);
  writeFileSync(join(cwd, 'keep.txt'), 'keep');
  symlinkSync(cwd, join(cwd, 'existing'), 'dir');
  for (const args of [['.'], ['existing'], ['keep.txt'], ['app', 'second'], ['--lang', 'es'],
    ['--framework', 'react'], ['--template', '../x'], ['--tools', 'codex,unknown'], ['--install', '--no-install']]) {
    assert.equal(run(...args).status, 1, args.join(' '));
  }
  assert.deepEqual(readdirSync(cwd).sort(), ['existing', 'keep.txt']);
  assert.equal(read(join(cwd, 'keep.txt')), 'keep');
});

test('CLI creates only the requested project rules and localized starter', t => {
  const { cwd, run } = setup(t);
  for (const choice of ['codex', 'cursor', 'claude', 'codex,claude', 'all']) {
    const app = join(cwd, choice);
    const result = run(choice, '--lang', 'zh', '--framework', 'next', '--template', 'ai', '--tools', choice, '--no-install');
    assert.equal(result.status, 0, result.stderr);
    assert.match(read(join(app, 'app/layout.tsx')), /lang="zh-CN"/);
    assert.match(read(join(app, 'App.tsx')), /Workspace/);
    for (const [tool, path] of [['codex', 'AGENTS.md'], ['cursor', '.cursor/rules/limiui.mdc'], ['claude', 'CLAUDE.md']]) {
      const enabled = choice === 'all' || choice.includes(tool);
      assert.equal(existsSync(join(app, path)), enabled);
      if (enabled) assert.match(read(join(app, path)), /limiui\/catalog.json|^@AGENTS.md/);
    }
  }
});

test('Repository examples resolve limiui from npm unless --offline is explicit', t => {
  const { cwd } = setup(t);
  for (const framework of ['vite', 'next']) {
    for (const offline of [false, true]) {
      const app = join(cwd, framework + '-' + offline);
      const result = spawnSync(process.execPath, ['scripts/create-example.mjs', framework, app, ...(offline ? ['--offline'] : [])]);
      assert.equal(result.status, 0, String(result.stderr));
      const archive = 'limiui-' + version + '.tgz';
      assert.equal(existsSync(join(app, archive)), offline);
      assert.equal(manifest(join(app, 'package.json')).dependencies.limiui, offline ? 'file:./' + archive : version);
    }
  }
});
