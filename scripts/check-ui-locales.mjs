// Exercise the shipped offline site so the checks do not depend on a dev server.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { destinations, entries } from '../build/ui/types/public.mjs';

const engine = process.argv[2] ?? 'chromium';
const browserType = { chromium, firefox, webkit }[engine];
assert.ok(browserType?.launch, 'Choose chromium, firefox or webkit');
// Isolate Nightly's profile registry on Macs that have never launched Firefox.
const home = engine === 'firefox' && process.platform === 'darwin'
  ? join(homedir(), 'Library', 'Caches', 'limiui-playwright') : undefined;
if (home) await mkdir(home, { recursive: true, mode: 0o700 });
let browser;
const errors = [];
try {
  browser = await browserType.launch({
    executablePath: engine === 'chromium' ? chromium.executablePath() : undefined,
    env: home ? { ...process.env, CFFIXED_USER_HOME: home } : undefined,
  });
  console.log('Testing', browserType.name(), browser.version());
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  page.setDefaultTimeout(12000);
  page.on('pageerror', error => {
    const route = new URL(page.url()).hash;
    errors.push(`${route} at ${page.viewportSize().width}px: ${error.message}`);
  });
  const gallery = page.locator('.gallery');
  const language = page.locator('.topbar .language-picker');
  const toggle = language.getByRole('combobox');
  const menu = language.getByRole('listbox');
  const preview = name => gallery.locator('.example').filter({ has: page.getByRole('heading', { name, exact: true }) }).locator('.sample');
  const locale = async lang => {
    await page.locator('html[lang="' + lang + '"] .gallery').waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await gallery.locator('.example').count(), entries.length);
  };

  await page.goto(new URL('../build/ui/index.html?lang=zh#components', import.meta.url).href);
  await locale('zh-CN');
  const secondary = page.getByRole('button', { name: '次要', exact: true }).first();
  assert.ok(await secondary.isVisible());
  assert.equal(await toggle.evaluate(el => getComputedStyle(el).boxShadow), 'none');
  await toggle.click();
  assert.deepEqual(await menu.getByRole('option').allInnerTexts(), ['English', '简体中文']);
  assert.equal(await menu.getByRole('option', { selected: true }).innerText(), '简体中文');
  await page.keyboard.press('Escape');
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
  assert.ok(await toggle.evaluate(el => document.activeElement === el));
  await toggle.press('ArrowUp');
  await toggle.press('Home');
  await toggle.press('Enter');
  await locale('en-US');
  assert.equal(await toggle.innerText(), 'English');
  assert.ok(page.url().endsWith('?lang=en#components'));
  const samples = await gallery.locator('.sample').evaluateAll(nodes => nodes.map(node => [
    node.innerText,
    ...[...node.querySelectorAll('*')].flatMap(el =>
      [el.ariaLabel, el.alt, el.placeholder, el.title, el.value, el.getAttribute('aria-valuetext')]),
  ].join(' ')));
  for (const sample of samples) assert.doesNotMatch(sample, /\p{Script=Han}/u);
  assert.match(await preview('Switch').innerText(), /Stream responses[\s\S]*Web search[\s\S]*Deep thinking/);

  const pagination = preview('Pagination').locator('.limi-pagination');
  async function verifyIndicator() {
    const aligned = await pagination.evaluate(async nav => {
      // Wait for both the resize notification and the scheduled alignment.
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const selected = nav.querySelector('[aria-current="page"]');
      return nav.style.getPropertyValue('--limi-indicator-position') ===
        `translate(${selected.offsetLeft}px, ${selected.offsetTop}px)` &&
        nav.style.getPropertyValue('--limi-indicator-width') === selected.offsetWidth + 'px';
    });
    assert.ok(aligned, 'Pagination indicator out of sync at ' + page.viewportSize().width + 'px');
  }
  const button = preview('Button').getByRole('button', { name: 'Secondary' });
  for (const width of [1680, 1440, 1280, 1120, 810, 390, 320]) {
    await page.setViewportSize({ width, height: 960 });
    await page.emulateMedia({ reducedMotion: width < 900 ? 'reduce' : 'no-preference' });
    // A responsive sidebar transition can change the grid width while resizing.
    await button.evaluate(async el => {
      const transitions = document.getAnimations().filter(animation =>
        animation instanceof CSSTransition && animation.effect.target.contains(el));
      await Promise.allSettled(transitions.map(animation => animation.finished));
    });
    await verifyIndicator();
    const tool = preview('ToolCall').getByText('B · Interview notes', { exact: true });
    const lines = await tool.evaluate(el => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getClientRects().length;
    });
    assert.equal(lines, 1, 'Tool name split at ' + width + 'px');
    const initial = await button.boundingBox();
    // The demo resets after 1.1 s. Observe before clicking and measure in the
    // first settled frame, without waiting for another driver round trip.
    const target = await button.elementHandle();
    const [snapshot] = await Promise.all([
      page.waitForFunction(el => {
        const loader = el.querySelector('.limi-button-loader');
        if (el.getAttribute('aria-busy') !== 'true' || !loader || getComputedStyle(loader).opacity !== '1') return;
        // The button springs back more slowly than the loader fades in.
        // Ignore the spinner's continuous animation, but wait for the two transitions.
        if (el.getAnimations().some(a => a instanceof CSSTransition && a.transitionProperty === 'scale') ||
            loader.getAnimations().some(a => a instanceof CSSTransition)) return;
        const rect = el.getBoundingClientRect();
        const icon = loader.querySelector('.limi-spinner').getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(el.lastChild);
        const text = range.getBoundingClientRect();
        return {
          width: rect.width, height: rect.height, inset: Math.min(icon.left - rect.left, rect.right - text.right),
          gap: text.left - icon.right, lines: range.getClientRects().length,
        };
      }, target),
      // Exercise a full press as well as taps that interrupt the press animation.
      button.click({ delay: width === 1440 ? 100 : 0 }),
    ]).catch(error => { throw new Error(`Loading state at ${width}px`, { cause: error }); });
    const measured = await snapshot.jsonValue();
    await snapshot.dispose();
    await target.dispose();
    assert.equal(measured.lines, 1);
    // Firefox can round the same fractional position differently after scrolling.
    assert.ok(Math.abs(measured.width - initial.width) < .01, `Loading changed width at ${width}px: ${initial.width} to ${measured.width}`);
    assert.ok(Math.abs(measured.height - initial.height) < .01, `Loading changed height at ${width}px: ${initial.height} to ${measured.height}`);
    assert.ok(measured.inset >= 4 && measured.gap >= 3, width + 'px ' + JSON.stringify(measured));
    const overflow = await gallery.locator('.sample').evaluateAll(nodes => nodes
      .filter(el => el.scrollWidth > el.clientWidth + 1)
      .map(el => el.closest('.example').querySelector('h2').textContent));
    assert.deepEqual(overflow, [], 'Preview overflow at ' + width + 'px ' + overflow.join(', '));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await button.and(page.locator('[aria-busy="true"]')).waitFor({ state: 'detached' });
  }

  // Rapid selection after wrapping must not be overwritten by an old resize callback.
  await pagination.getByRole('button', { name: '5', exact: true }).click();
  assert.equal(await pagination.locator('[aria-current="page"]').innerText(), '5');
  await pagination.getByRole('button', { name: '1', exact: true }).click();
  assert.equal(await pagination.locator('[aria-current="page"]').innerText(), '1');
  await verifyIndicator();

  // The model can stop writing before its tools finish. Only the outstanding tool stays animated.
  const parallel = preview('ToolCall');
  const log = parallel.getByRole('log');
  const calls = log.locator('.limi-tool-call');
  const run = name => parallel.getByRole('button', { name, exact: true }).click();
  const checkPartial = async () => {
    await parallel.getByText('Running · 1/2 complete', { exact: true }).waitFor();
    assert.equal(await log.getAttribute('aria-busy'), 'true');
    assert.equal(await log.locator('.limi-stream').getAttribute('aria-busy'), 'false');
    assert.equal(await log.locator('.limi-stream-caret').count(), 0);
    assert.deepEqual(await calls.evaluateAll(nodes => nodes.map(n => n.dataset.status)), ['success', 'running']);
    assert.ok(await calls.first().getByText(/8 recordings/).isVisible());
    assert.equal(await calls.first().locator('.limi-ai-spark').count(), 0);
    assert.equal(await calls.last().locator('.limi-ai-spark').count(), 1);
  };
  await checkPartial();
  await run('Fail B');
  assert.equal(await log.getAttribute('aria-busy'), 'false');
  await run('Retry B · Interview notes');
  await checkPartial();
  await run('Finish B');
  assert.equal(await log.getAttribute('aria-busy'), 'false');
  assert.ok(await parallel.getByText('2/2 complete', { exact: true }).isVisible());
  assert.ok(await calls.last().getByText(/7 notes found/).isVisible());
  await run('Replay');
  await checkPartial();
  await run('Stop');
  assert.equal(await log.getAttribute('aria-busy'), 'false');
  assert.ok(await calls.first().getByText(/8 recordings/).isVisible());
  assert.equal(await calls.last().getAttribute('data-status'), 'stopped');

  // The changing timer stays outside the accessible name but inside the click target.
  const thinking = preview('Thinking');
  const disclosure = thinking.getByRole('button', { name: 'Thinking', exact: true });
  await disclosure.scrollIntoViewIfNeeded();
  assert.equal(await disclosure.getAttribute('aria-expanded'), 'true');
  assert.ok(await thinking.getByRole('timer').evaluate(timer => {
    const { x, y, width, height } = timer.getBoundingClientRect();
    return document.elementFromPoint(x + width / 2, y + height / 2) === timer.parentElement.querySelector('button');
  }));
  await disclosure.click();
  assert.equal(await disclosure.getAttribute('aria-expanded'), 'false');
  await disclosure.press('Space');
  assert.equal(await disclosure.getAttribute('aria-expanded'), 'true');

  const select = preview('Select').getByRole('combobox', { name: 'Model type' });
  await select.click();
  await page.getByRole('option', { name: 'Image generation', exact: true }).click();
  assert.equal(await select.innerText(), 'Image generation');

  const picker = preview('DatePicker').locator('button').first();
  await picker.click();
  const calendar = page.getByRole('dialog', { name: 'Select date' });
  await calendar.getByRole('button', { name: 'Next month' }).click();
  assert.doesNotMatch(await calendar.innerText(), /\p{Script=Han}/u);
  await page.keyboard.press('Escape');
  await calendar.waitFor({ state: 'hidden' });
  assert.ok(await picker.evaluate(el => document.activeElement === el));
  await picker.press('ArrowDown');
  await calendar.getByRole('grid').waitFor();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await calendar.waitFor({ state: 'hidden' });
  assert.ok(await picker.evaluate(el => document.activeElement === el));
  assert.notEqual(await picker.innerText(), 'Pick a publish date');

  await preview('Dialog').getByRole('button', { name: 'New project' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByPlaceholder('Enter a name').fill('项目 A');
  await dialog.getByRole('button', { name: 'Create', exact: true }).click();
  await preview('Dialog').getByText('Created 项目 A').waitFor();
  await toggle.click();
  const bounds = await menu.boundingBox();
  assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= page.viewportSize().width);
  await menu.getByRole('option', { name: '简体中文', exact: true }).click();
  await locale('zh-CN');
  assert.ok(await secondary.isVisible());
  assert.match(await gallery.innerText(), /流式输出[\s\S]*联网搜索[\s\S]*深度思考/);

  await page.setViewportSize({ width: 1440, height: 960 });
  await toggle.click();
  await menu.getByRole('option', { name: 'English', exact: true }).click();
  await locale('en-US');
  const navigate = async route => {
    const oldTitle = await page.title();
    await page.evaluate(id => { location.hash = id; }, route);
    await page.waitForFunction(title => document.title !== title, oldTitle);
    await page.evaluate(() => document.fonts.ready);
  };

  // The quick-start example deliberately nests both languages in one page.
  await navigate('guide');
  const local = page.locator('.locale-sample');
  for (const [name, lang, lineHeight] of [['简体中文', 'zh-CN', '1.72'], ['English', 'en-US', '1.55']]) {
    await local.getByText(name, { exact: true }).click();
    const sample = local.locator('div[lang="' + lang + '"]');
    const font = await sample.evaluate(el => getComputedStyle(el).getPropertyValue('--limi-font-body'));
    assert.ok(font.includes('/' + lineHeight), font);
    assert.equal(await page.locator('html').getAttribute('lang'), 'en-US');
  }

  const templates = destinations.map(([id]) => id).filter(id => id.startsWith('templates/'));
  for (const route of ['home', 'blocks', 'changelog', ...templates]) {
    await navigate(route);
    if (route === 'home') {
      const footer = page.locator('.store-foot .language-picker');
      const trigger = footer.getByRole('combobox');
      assert.equal(await trigger.innerText(), 'English');
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await trigger.click();
      const options = footer.getByRole('listbox');
      assert.equal(await options.getAttribute('data-side'), 'top');
      await options.getByRole('option', { selected: true }).click();
      await options.waitFor({ state: 'hidden' });
      assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
    }
    const content = await page.evaluate(() => [
      document.title, document.body.innerText,
      ...[...document.querySelectorAll('input, textarea, [aria-label], [alt], [title]')].flatMap(el =>
        [el.placeholder, el.value, el.ariaLabel, el.alt, el.title]),
    ].join(' '));
    assert.doesNotMatch(content, /\p{Script=Han}/u, route);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route);
  }
  assert.deepEqual(errors, []);
  console.log('Verified language switching, %d previews, %d templates, overlays, input and loading at 7 widths.', entries.length, templates.length);
} finally {
  await browser?.close();
}
