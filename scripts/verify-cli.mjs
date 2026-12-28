// Exercise the actual packed binary and the public limiui dependency outside the repository.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { setTimeout as wait } from 'node:timers/promises';
import { chromium } from 'playwright';

const root = await mkdtemp(join(tmpdir(), 'limiui-client-'));
const env = { ...process.env, NODE_PATH: '', npm_config_prefer_offline: 'true', NEXT_TELEMETRY_DISABLED: '1', npm_config_registry: 'https://registry.npmjs.org/' };
const run = (cwd, cmd, args) => execFileSync(cmd, args, { cwd, env, stdio: 'inherit', timeout: 180000 });
const json = async file => JSON.parse(await readFile(file, 'utf8'));
const { version } = await json('packages/create-limiui/package.json');

async function exercise(browser, cwd, framework, template, lang) {
  const socket = createServer().listen(0, '127.0.0.1');
  await once(socket, 'listening');
  const port = String(socket.address().port);
  await new Promise(done => socket.close(done));
  const url = 'http://127.0.0.1:' + port;
  const server = spawn('npm', ['run', 'dev', '--', framework === 'vite' ? '--host' : '--hostname', '127.0.0.1', '--port', port],
    { cwd, env, detached: true, stdio: 'inherit' });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  try {
    for (let i = 0; i < 120; i++) {
      if (server.exitCode !== null) throw Error('Dev server exited');
      if (await fetch(url).then(async r => { await r.text(); return r.ok; }, () => false)) break;
      await wait(500);
    }
    await page.goto(url);
    const main = page.locator('main.starter');
    await main.waitFor();
    const checkLayout = async zh => {
      await page.locator('html[lang="' + (zh ? 'zh-CN' : 'en-US') + '"][data-theme]').waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      if (!zh) assert.doesNotMatch((await main.innerText()).replace('简体中文', ''), /\p{Script=Han}/u);
    };
    await checkLayout(lang === 'zh');
    await main.getByRole('button', { name: 'English', exact: true }).click();
    await checkLayout(false);
    await main.getByRole('switch').click();
    await page.locator('html[data-theme=dark]').waitFor();
    if (template === 'ai') {
      const input = main.locator('textarea');
      await input.fill('Ship the app');
      await input.press('Enter');
      await main.getByText(/Define success/).waitFor();
      await input.fill('Second goal');
      await input.press('Enter');
      await main.getByRole('button', {name:/stop/i}).click();
      await wait(1300);
      await main.getByText('Stopped', { exact: true }).waitFor();
    } else if (template === 'dashboard') {
      await main.getByText('9,930', { exact: true }).waitFor();
      await main.getByRole('button', { name: '14 days' }).click();
      await main.getByText('16,910', { exact: true }).waitFor();
    } else {
      await main.getByRole('button', { name: /Clicks/ }).click();
      await main.getByRole('button', { name: /Clicks 1/ }).waitFor();
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 320, height: 760 });
    for (const zh of [true, false, true]) {
      await main.getByRole('button', { name: zh ? '简体中文' : 'English', exact: true }).click();
      await checkLayout(zh);
    }
    if (template === 'ai') await main.getByText('已停止', { exact: true }).waitFor();
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
    if (server.exitCode === null) {
      const done = once(server, 'exit');
      process.kill(-server.pid, 'SIGTERM');
      await done;
    }
  }
}

let browser;
try {
  const archive = resolve('build/cli/create-limiui-' + version + '.tgz');
  const cli = join(root, 'cli');
  await mkdir(cli);
  run(cli, 'npm', ['install', '--prefix', cli, '--no-audit', '--no-fund', '--ignore-scripts', archive]);
  browser = await chromium.launch();
  for (const framework of ['vite', 'next']) {
    for (const template of ['blank', 'ai', 'dashboard']) {
      const name = framework + '-' + template;
      const lang = (framework === 'vite') === (template === 'ai') ? 'zh' : 'en';
      const cwd = join(root, name);
      const tools = template === 'blank' ? 'none' : 'all';
      run(root, join(cli, 'node_modules/.bin/create-limiui'), [name, '--framework', framework,
        '--lang', lang, '--template', template, '--tools', tools, '--yes', '--install']);
      const lock = await json(join(cwd, 'package-lock.json'));
      const dep = lock.packages['node_modules/limiui'];
      assert.equal(dep.resolved, 'https://registry.npmjs.org/limiui/-/limiui-' + dep.version + '.tgz');
      run(cwd, 'npm', ['run', 'check']);
      run(cwd, 'npm', ['run', 'build']);
      await exercise(browser, cwd, framework, template, lang);
      const instructions = await readFile(join(cwd, 'AGENTS.md'), 'utf8').catch(error => {
        if (error.code !== 'ENOENT') throw error;
        return null;
      });
      assert.equal(instructions, tools === 'none' ? null : await readFile('packages/create-limiui/templates/limiui-instructions.md', 'utf8'));
      console.log('PASS', name, lang, dep.version);
      await rm(cwd, { recursive: true });
    }
  }
} finally {
  await browser?.close();
  await rm(root, { recursive: true, force: true });
}
