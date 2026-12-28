// Run against the deployable site on a loopback port, including installations under a prefix.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createApp } from '../build/ui/kits/chat/server.mjs';
import { destinations } from '../build/ui/types/public.mjs';
import { sitePaths } from './site-url.mjs';

const dir = fileURLToPath(new URL('../build/ui/site/', import.meta.url));
const html = await readFile(dir + 'index.html', 'utf8');
const { base } = sitePaths(html.match(/\bdata-base="([^"]*)"/)?.[1]);
const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const browser = await chromium.launch({ executablePath: chromium.executablePath() });
const server = createApp({ dir, staticBase: base });
const errors = [];
const violations = [];
const requests = [];
const routes = ['', 'playground', 'components', 'blocks', 'guide', 'tokens', 'motion', 'templates', 'plans', 'icons', 'illustrations',
  ...destinations.map(([id]) => id).filter(id => id.startsWith('templates/'))];
try {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const url = 'http://127.0.0.1:' + server.address().port + base + '/';
  const githubUrl = 'https://github.com/limileo/LimiUI';
  const githubApi = 'https://api.github.com/repos/limileo/LimiUI';
  let starCount = 99;
  async function open(page, path, lang = 'en') {
    const response = await page.goto(url + path + '?lang=' + lang);
    assert.ok(response.ok(), path);
    await page.waitForSelector('#root > :not(noscript)');
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('html').getAttribute('lang'), lang === 'en' ? 'en-US' : 'zh-CN');
  }
  async function context(options) {
    const page = await browser.newPage({ reducedMotion: 'reduce', ...options });
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => requests.push(request.url()));
    await page.route(githubApi, route => route.fulfill({
      status: starCount === null ? 404 : 200,
      json: { stargazers_count: starCount },
    }));
    page.setDefaultTimeout(10000);
    return page;
  }
  const page = await context({ viewport: { width: 1440, height: 900 } });
  async function checkDocsHeader(page, lang, compact = false) {
    const header = page.locator('.docs .topbar');
    const link = header.getByRole('link', { name: /GitHub/ });
    assert.ok(await link.isVisible());
    assert.equal(await header.locator('a[download]').count(), 0);
    assert.equal(await link.getAttribute('href'), githubUrl);
    assert.equal(await link.getAttribute('target'), '_blank');
    assert.match(await link.getAttribute('rel'), /\bnoopener\b/);
    assert.match(await link.getAttribute('aria-label'), lang === 'zh' ? /新标签页/ : /new tab/);
    assert.ok(await link.locator('svg').isVisible());
    assert.equal(await link.locator('span').isVisible(), !compact);
  }
  async function checkProjectLinks(group, lang) {
    await group.waitFor({ state: 'visible' });
    const links = group.getByRole('link');
    assert.equal(await links.count(), 2);
    const urls = [githubUrl, 'https://x.com/limi_lab'];
    for (const [index, href] of urls.entries()) {
      const link = links.nth(index);
      assert.equal(await link.getAttribute('href'), href);
      assert.equal(await link.getAttribute('target'), '_blank');
      assert.match(await link.getAttribute('rel'), /\bnoopener\b/);
      assert.match(await link.getAttribute('aria-label'), lang === 'zh' ? /新标签页/ : /new tab/);
    }
  }
  async function audit(page, label) {
    await page.addScriptTag({ path: axe });
    const findings = await page.evaluate(async () => {
      const result = await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        resultTypes: ['violations'],
      });
      return result.violations.flatMap(rule => rule.nodes.map(node => ({
        rule: rule.id, selector: node.target.join(' '), reason: node.failureSummary,
      })));
    });
    for (const finding of findings) {
      violations.push({ label, ...finding });
      console.error(label, finding.rule, finding.selector, finding.reason);
    }
  }

  for (const [lang, colorScheme, stars, expected] of [
    ['en', 'light', 99, ''], ['zh', 'dark', 100, '100'], ['zh', 'light', null, ''], ['en', 'dark', 1234, '1,234'],
  ]) {
    starCount = stars;
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    for (const path of routes) {
      await open(page, path, lang);
      assert.equal(await page.locator('html').getAttribute('data-theme'), colorScheme);
      if (path === 'playground') {
        await page.locator('.live-status').filter({ hasText: lang === 'en' ? 'Ready' : '运行成功' }).waitFor();
      }
      await audit(page, lang + ' ' + (path || 'home'));
      if (['components', 'blocks', 'guide', 'tokens', 'motion', 'icons', 'illustrations'].includes(path)) {
        await checkDocsHeader(page, lang);
      }
      assert.equal(await page.locator('a[download$=".tgz"]').count(), 0, path);
      if (path === 'guide') {
        assert.equal(await page.locator('.document pre').first().textContent(), 'npm install limiui');
        assert.doesNotMatch(await page.locator('body').innerText(), /npm install \.\/limiui-/);
        const assistant = page.locator('.assistant-options').locator('..');
        for (const [label, expected] of [['Agent Skill', '$limiui'], ['llms.txt', 'https://ui.limi.art/llms.txt'], ['MCP', 'codex mcp add limiui']]) {
          await assistant.getByRole('button', { name: label, exact: true }).click();
          assert.ok((await assistant.locator('pre').textContent()).includes(expected));
        }
        assert.ok((await assistant.locator('a').getAttribute('href')).endsWith(lang === 'en' ? 'coding-assistants.en.md' : 'coding-assistants.md'));
      }
      if (!path || path === 'plans') {
        const actions = page.locator(path ? '.kit-grid .market-actions' : '.store-end .market-actions');
        const github = actions.getByRole('link', { name: /GitHub/ });
        assert.ok(await github.isVisible());
        assert.equal(await github.getAttribute('href'), githubUrl);
        assert.equal(await github.getAttribute('target'), '_blank');
        assert.match(await github.getAttribute('rel'), /\bnoopener\b/);
        const docs = actions.getByRole('link', { name: lang === 'zh' ? '查看文档' : 'Read docs' });
        assert.equal((await github.boundingBox()).height, (await docs.boundingBox()).height);
        assert.equal(await page.locator('.foot-install code').textContent(), 'npm install limiui');
        assert.equal(await page.locator('.store-foot a[download], .store .kit-grid a[download]').count(), 0);
        for (const file of ['LICENSE', 'THIRD_PARTY_NOTICES.md']) {
          assert.equal(await page.locator('a[href="' + githubUrl + '/blob/main/' + file + '"]').count(), path ? 2 : 1);
        }
      }
      if (!path) {
        const header = page.locator('.store-header');
        const links = header.locator(':scope > .project-links');
        await checkProjectLinks(links, lang);
        assert.equal(await header.locator('a[download]').count(), 0);
        assert.equal(await links.getByRole('link').first().textContent(), expected);
        assert.equal(await links.locator('.project-stars').count(), expected ? 1 : 0);
        await checkProjectLinks(page.locator('.store-foot .project-links'), lang);
        const first = page.locator('.kit-screen').first();
        await first.scrollIntoViewIfNeeded();
        await first.locator(':scope > *').first().waitFor({ state: 'attached' });
      }
    }
    console.log('Scanned', routes.length, lang, colorScheme, 'pages.');
  }

  // Interrupt hover while the transition is in progress. Reduced motion must also return to rest.
  await open(page, 'components/button');
  const language = page.locator('.topbar .language-toggle');
  for (const reducedMotion of ['no-preference', 'reduce']) {
    await page.emulateMedia({ reducedMotion });
    await page.mouse.move(1, 1);
    const rest = await language.evaluate(el => {
      const style = getComputedStyle(el);
      return [style.backgroundColor, style.borderColor, style.boxShadow, el.offsetWidth, el.offsetHeight];
    });
    assert.equal(rest[2], 'none');
    await language.hover();
    const duration = await language.evaluate(el => parseFloat(getComputedStyle(el).transitionDuration));
    assert.equal(duration > 0, reducedMotion === 'no-preference');
    await page.mouse.move(1, 1);
    const end = await language.evaluate(async el => {
      await Promise.allSettled(el.getAnimations().map(animation => animation.finished));
      const style = getComputedStyle(el);
      return [style.backgroundColor, style.borderColor, style.boxShadow, el.offsetWidth, el.offsetHeight];
    });
    assert.deepEqual(end, rest);
  }

  // Only Code requests raw TSX. Exercise recovery from a failed request and both import modes.
  const example = url + 'assets/examples/button.json';
  assert.ok(!requests.some(href => href.startsWith(url + 'assets/examples/')));
  await page.route(example, route => route.fulfill({ status: 503, body: '' }), { times: 1 });
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  const source = page.locator('.source');
  await source.getByRole('button', { name: 'Retry' }).click();
  const code = source.locator('pre code');
  assert.match(await code.textContent(), /from 'limiui'/);
  await source.getByRole('button', { name: 'Local source' }).click();
  assert.match(await code.textContent(), /from '@\/components\/ui'/);
  assert.equal(requests.filter(href => href === example).length, 2);

  await open(page, 'components/illustration');
  const links = await page.locator('.art-files a[download]').evaluateAll(links => links.map(link => link.href));
  assert.equal(links.length, 2);
  for (const link of links) {
    assert.ok(link.startsWith(url + 'assets/illustrations/'));
    assert.match(await (await page.request.get(link)).text(), /<svg\b/);
  }

  const touch = await context({ viewport: { width: 390, height: 840 }, hasTouch: true, isMobile: true });
  starCount = 100;
  await open(touch, '', 'zh');
  assert.ok(await touch.locator('.store-header > .project-links').isHidden());
  await checkProjectLinks(touch.locator('.store-foot .project-links'), 'zh');
  await touch.locator('.store-menu').tap();
  await checkProjectLinks(touch.locator('.phone-links + .project-links'), 'zh');
  assert.equal(await touch.locator('.phone-links + .project-links .project-stars').innerText(), '100');
  await open(touch, 'components');
  await checkDocsHeader(touch, 'en', true);
  await audit(touch, 'mobile components');
  const remove = touch.locator('.limi-tile-remove');
  const count = await remove.count();
  assert.ok(count > 0);
  const rect = await remove.first().boundingBox();
  assert.ok(rect.width >= 24 && rect.height >= 24);
  await remove.first().tap();
  await touch.waitForFunction(n => document.querySelectorAll('.limi-tile-remove').length === n - 1, count);
  await touch.locator('.topbar .language-toggle').tap();
  await touch.getByRole('option', { name: '简体中文' }).tap();
  await touch.locator('html[lang="zh-CN"] .gallery').waitFor();
  await checkDocsHeader(touch, 'zh', true);

  await touch.setViewportSize({ width: 320, height: 720 });
  for (const lang of ['en', 'zh']) {
    await open(touch, 'plans', lang);
    const buttons = touch.locator('.kit-grid .market-actions a');
    const [github, docs] = await buttons.evaluateAll(items => items.map(item => item.getBoundingClientRect().toJSON()));
    assert.equal(github.y, docs.y, lang + ' licensing actions wrap at 320px');
    assert.ok(github.right < docs.left && docs.right <= 320);
    await buttons.last().tap();
    await touch.locator('.document pre').first().waitFor();
    assert.equal(await touch.locator('.document pre').first().textContent(), 'npm install limiui');
  }

  assert.deepEqual(errors, []);
  assert.equal(violations.length, 0, 'See axe findings above');
  console.log('Verified mobile controls, code retry, imports and SVG downloads under', base || '/');
} finally {
  await browser.close();
  server.close();
}
