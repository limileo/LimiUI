// Check actual DOM widths and the API table for each localized page without fetching TSX.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { entries } from '../build/ui/types/public.mjs';

const browser = await chromium.launch({ executablePath: chromium.executablePath() });
const errors = [];
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(10000);
  for (const [lang, width] of [['en', 320], ['zh', 390]]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(new URL('../build/ui/index.html?lang=' + lang + '#components', import.meta.url).href);
    await page.locator('.gallery').waitFor();
    for (const { id, name, props } of entries) {
      await page.evaluate(id => { location.hash = id; }, id);
      await page.waitForFunction(name => document.querySelector('.detail h1')?.textContent.includes(name), name);
      const report = await page.locator('.detail').evaluate(node => ({
        rows: Array.from(node.querySelectorAll('.api tbody tr'), row =>
          Array.from(row.cells, cell => cell.textContent.trim())),
        text: [document.title, ...Array.from(node.querySelectorAll('.api,h1,h2,p,button'), el => el.innerText)].join(' '),
        overflow: [document.documentElement, ...node.querySelectorAll('.api td,.sample')].filter(el =>
          el.clientWidth && el.scrollWidth > el.clientWidth + 1).map(el => el.tagName),
      }));
      const label = lang + ' ' + id;
      assert.deepEqual(report.overflow, [], label);
      assert.deepEqual(report.rows.map(row => row[0]), props.map(row => row[0]), label);
      assert.ok(report.rows.every(row => row.length === 3 && row.every(Boolean)), label);
      if (lang === 'en') assert.doesNotMatch(report.text, /\p{Script=Han}/u, label);
    }
    console.log('Verified', lang, entries.length, 'detail pages and',
      entries.reduce((sum, item) => sum + item.props.length, 0), 'API rows at', width + 'px.');
  }

  // The offline document must display code without the site or any network connection.
  await page.context().setOffline(true);
  await page.evaluate(() => { location.hash = 'button'; });
  await page.locator('.detail .play-tools button').nth(1).click();
  assert.match(await page.locator('.source pre code').textContent(), /from 'limiui'/);
  for (const lang of ['zh', 'en']) {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto(new URL('../build/ui/index.html?lang=' + lang + '#guide', import.meta.url).href);
    const group = page.getByRole('group', { name: lang === 'en' ? 'Example framework' : '示例框架' });
    const panel = group.locator('../..');
    const starters = page.getByRole('group', {name: lang === 'en' ? 'Project template' : '项目模板'});
    await group.waitFor();
    const commands = await page.locator('.document pre').allTextContents();
    assert.ok(commands.some(command => command.trim() === 'npm install limiui'));
    assert.ok(commands.some(command => command.startsWith('npm install ./limiui-')));
    for (const [framework, name] of [['vite', 'Vite'], ['next', 'Next.js'], ['vite', 'Vite']]) {
      await group.getByRole('button', { name, exact: true }).click();
      for (const [i, template] of ['blank', 'ai', 'dashboard'].entries()) {
        await starters.getByRole('button').nth(i).click();
        const code = panel.locator('pre');
        assert.ok(await code.evaluate(el => el.scrollWidth <= el.clientWidth));
        assert.ok(await code.locator('code > span').evaluateAll(words =>
          words.length > 0 && words.every(word => word.offsetHeight <= parseFloat(getComputedStyle(word).lineHeight) + 1)));
        const text = await code.textContent();
        assert.equal(text.trim(), `npx create-limiui@latest my-app --framework ${framework} --template ${template} --lang ${lang} --yes --install\ncd my-app\nnpm run dev`);
      }
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
