import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile, mkdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { createApp } from '../build/ui/kits/chat/server.mjs';
import { sitePaths } from './site-url.mjs';

const dir = resolve('build/ui/site');
const html = await readFile(join(dir, 'index.html'), 'utf8');
const { base } = sitePaths(html.match(/\bdata-base="([^"]*)"/)?.[1]);
const catalog = JSON.parse(await readFile(join(dir, 'catalog.json'), 'utf8'));
const server = createApp({ dir, staticBase: base }).listen(0, '127.0.0.1');
await once(server, 'listening');
const url = 'http://127.0.0.1:' + server.address().port + base;

async function check(engine) {
  const home = engine === firefox && process.platform === 'darwin'
    ? join(homedir(), 'Library', 'Caches', 'limiui-playwright') : undefined;
  if (home) await mkdir(home, { recursive: true, mode: 0o700 });
  const browser = await engine.launch({ env: home ? { ...process.env, CFFIXED_USER_HOME: home } : undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    const requests = [];
    page.setDefaultTimeout(12000);
    page.on('pageerror', e => errors.push(e.message));
    page.on('request', r => requests.push(r.url()));
    await page.route('https://api.github.com/**', route => route.fulfill({ json: { stargazers_count: 50 } }));
    await page.addInitScript(() => {
      if (window === parent) Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async text => { window.lastCopy = text; } },
      });
    });
    await page.goto(url + '/components/button/?lang=en');
    await page.locator('.play-tools').getByText('Code', { exact: true }).click();
    const open = page.getByRole('link', { name: 'Open playground' });
    await open.waitFor();
    assert.ok(!requests.some(href => href.includes('/assets/play-')), 'No IDE assets on component pages');
    await open.click();
    const frame = page.frameLocator('.live-result iframe');
    const content = page.locator('.live-editor .cm-content');
    const status = text => page.locator('.live-status').filter({ hasText: text }).waitFor();
    const result = text => frame.getByText(text, { exact: true }).first().waitFor();
    const edit = async code => {
      await content.click();
      await content.press('ControlOrMeta+a');
      await page.keyboard.insertText(code);
    };
    await status('Ready');
    await result('Primary');
    assert.equal(await page.locator('.live-result iframe').getAttribute('sandbox'), 'allow-scripts');
    const sample = "import { Button } from 'limiui'; export default function Demo(){ const label: string = 'Edited'; return <Button>{label}</Button> }";
    await edit(sample);
    await result('Edited');
    await page.getByRole('button', { name: 'Copy', exact: true }).click();
    assert.equal(await page.evaluate(() => window.lastCopy), sample);
    await edit("export default function Broken( {");
    await page.locator('.live-error').waitFor();
    await edit("export default function Broken() {throw Error('Render failed')}");
    await page.locator('.live-error').filter({ hasText: 'Render failed' }).waitFor();
    await edit("import Foo from 'unknown'; export default function App(){return <Foo/>}");
    await page.locator('.live-error').filter({ hasText: 'Unsupported import' }).waitFor();
    await page.locator('.live-toolbar').getByRole('switch').click();
    await edit(sample);
    await status('Not run yet');
    await content.press('ControlOrMeta+Enter');
    await result('Edited');
    await status('Ready');
    await page.reload();
    await status('Draft restored');
    await result('Primary');
    await page.locator('.live-actions .limi-button').click();
    await result('Edited');
    await page.getByRole('button', { name: 'Reset', exact: true }).click();
    await result('Primary');
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await frame.locator('html[data-theme=dark]').waitFor();

    if (engine === chromium) {
      const select = page.locator('.live-heading select');
      const ids = await select.locator('option').evaluateAll(options => options.map(o => o.value));
      assert.deepEqual(ids.sort(), catalog.demos.map(item => item.id).sort());
      for (const item of catalog.demos) {
        await select.selectOption(item.id, { force: true });
        await page.locator('iframe[title="' + item.name + ' example preview"]').waitFor();
        await status(/Ready|Error/);
        assert.equal(await page.locator('.live-error').count(), 0, item.id);
      }
      console.log(catalog.demos.length, 'catalog examples rendered');
    }
    await page.goto(url + '/playground/?lang=zh&example=blocks%2Fcomposer');
    await status('运行成功');
    await frame.locator('textarea').first().waitFor();
    assert.equal(await page.locator('.live-toolbar a').getAttribute('href'), base + '/blocks/composer/?lang=zh');
    for (const width of [820, 390, 320]) {
      await page.setViewportSize({ width, height: 820 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert.ok(await frame.locator('html').evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    }
    assert.deepEqual(errors, []);
    console.log(engine.name(), 'TSX editing, isolation, recovery, drafts, theme and mobile passed');
  } finally {
    await browser.close();
  }
}

try {
  for (const engine of [chromium, firefox, webkit]) await check(engine);
} finally {
  server.close();
}
