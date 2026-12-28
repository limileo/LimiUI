// Exercise the separately packaged starters, keeping browser storage between locale changes.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createApp } from '../build/ui/kits/chat/server.mjs';

const browser = await chromium.launch({ executablePath: chromium.executablePath() });
const errors = [];
const starters = {
  chat: ['chat'], research: ['research'], dashboard: ['usage', 'growth', 'revenue'],
  workflow: ['writing', 'agent', 'analytics'], sites: ['gateway', 'notes', 'vault', 'build'],
};
const keys = { chat: 'limiui:starter.v2', research: 'limiui:interview-demo-v1', writing: 'limiui:writing:session-v1' };
async function open(page, url, id, lang) {
  await page.goto(url + '?lang=' + lang + '#' + id);
  await page.waitForSelector('#root > *');
  await page.waitForFunction(lang => document.documentElement.lang === lang && document.body.innerText.trim(),
    lang === 'en' ? 'en-US' : 'zh-CN');
  if (keys[id]) {
    await page.waitForFunction(([id, key]) => (id === 'writing' ? sessionStorage : localStorage).getItem(key), [id, keys[id]]);
  }
}
async function content(page) {
  return page.evaluate(() => [
    document.title, document.body.innerText,
    ...[...document.querySelectorAll('input, textarea, [aria-label], [alt], [title]')].flatMap(el =>
      [el.placeholder, el.value, el.ariaLabel, el.alt, el.title]),
  ].join(' '));
}
async function verifyEdits(page, url, id) {
  const key = keys[id];
  const title = 'My project 我的项目';
  const note = '草稿 Draft';
  // Seed the saved edits after pagehide has flushed any pending changes from the previous view.
  await page.addInitScript(({ id, key, title, note }) => {
    if (location.hash !== '#' + id || location.search !== '?lang=en') return;
    const storage = id === 'writing' ? sessionStorage : localStorage;
    const data = JSON.parse(storage.getItem(key));
    if (id === 'chat') {
      data.threads[0].title = title;
      data.threads[0].draft = note;
      data.threads[0].turns[0].versions[0].draft = note;
    } else {
      data[0].title = title;
      if (id === 'research') data[0].note = note;
      else data[0].text = note;
    }
    storage.setItem(key, JSON.stringify(data));
  }, { id, key, title, note });
  await open(page, url, id, 'en');
  await page.waitForFunction(title => document.body.innerText.includes(title) ||
    Array.from(document.querySelectorAll('input')).some(el => el.value === title), title);
  const sample = await page.evaluate(({ id, key }) => {
    const data = JSON.parse((id === 'writing' ? sessionStorage : localStorage).getItem(key));
    if (id === 'chat') return [data.threads[0].title, data.threads[0].draft, data.threads[0].turns[0].versions[0].draft];
    return [data[0].title, id === 'research' ? data[0].note : data[0].text];
  }, { id, key });
  assert.deepEqual(sample, id === 'chat' ? [title, note, note] : [title, note], id);
}

try {
  for (const [kit, pages] of Object.entries(starters)) {
    const app = kit === 'chat' || kit === 'research';
    const dir = fileURLToPath(new URL('../build/ui/kits/' + kit + (app ? '/public/' : '/'), import.meta.url));
    const server = app ? createApp({ dir, mode: kit }) : null;
    const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 960 } });
    page.setDefaultTimeout(8000);
    page.on('pageerror', error => errors.push(error.message));
    try {
      if (server) {
        server.listen(0, '127.0.0.1');
        await once(server, 'listening');
      }
      const url = server ? 'http://127.0.0.1:' + server.address().port + '/' :
        new URL('../build/ui/kits/' + kit + '/index.html', import.meta.url).href;
      for (const id of pages) {
        await open(page, url, id, 'zh');
        const chinese = await content(page);
        assert.match(chinese, /\p{Script=Han}/u, id);
        await open(page, url, id, 'en');
        assert.doesNotMatch(await content(page), /\p{Script=Han}/u, id);
        await open(page, url, id, 'zh');
        assert.match(await content(page), /\p{Script=Han}/u, id);
        if (keys[id]) await verifyEdits(page, url, id);
      }
      console.log('Verified language round trips in', pages.join(', '));
    } finally {
      await page.close();
      server?.close();
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
