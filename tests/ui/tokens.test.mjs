import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { FileQueue } from '../../build/ui/package/blocks.js';
import { IconGuide, TokenIndex, Tokens, canonicalRoute, destinations, entries, pathFor, positionPage, routeFor, tokenSections } from '../../build/ui/types/public.mjs';

const read = name => readFileSync(new URL('../../build/ui/' + name, import.meta.url), 'utf8');

test('独立结果在有内容时留 12px，字数和文件错误说明留 8px，复制示例沿用组件包样式', () => {
  const css = read('package/styles.css');
  const { demos } = JSON.parse(read('package/catalog.json'));
  assert.match(css, /\.limi-control-note:not\(:empty\)\s*\{\s*margin-block-start: var\(--limi-space-3\)/);
  assert.match(css, /\.limi-control-note\[data-compact="true"\]:not\(:empty\)\s*\{\s*margin-block-start: var\(--limi-space-2\)/);
  const render = id => renderToStaticMarkup(createElement(entries.find(entry => entry.id === id).Demo));
  for (const id of ['dialog', 'agent-plan', 'sources', 'suggestion', 'composer-workspace']) {
    assert.match(render(id), /class="limi-control-note"[^>]*><\//, id);
    assert.ok(demos.find(d => d.id === id).example.includes('limi-control-note'), id);
  }
  assert.match(render('textarea'), /class="limi-control-note" data-compact="true">0 \/ 120/);
  const file = { id: 'a', name: 'a.txt', size: 12, state: 'error', error: '请重试' };
  assert.match(renderToStaticMarkup(createElement(FileQueue, { items: [file] })),
    /role="alert" class="limi-control-note" data-compact="true">请重试/);
});

test('快捷导航提供站点直达地址和离线片段地址，当前章节只有一个位置标记', () => {
  const offline = read('index.html');
  for (const online of [false, true]) {
    const markup = renderToStaticMarkup(createElement(TokenIndex, { online, route: 'tokens/borders', onNavigate() {} }));
    const links = [...markup.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]+)/g)];
    assert.deepEqual(links.map(([, url, title]) => [url, title]),
      Object.entries(tokenSections).map(([id, [title]]) => [(online ? '/' : '#') + id, title]));
    assert.deepEqual(links.filter(([link]) => link.includes('aria-current="location"')).map(([, , title]) => title), ['描边与高度']);
    if (!online) for (const [, url, title] of links) {
      assert.ok(offline.includes(url.slice(1)) && offline.includes(title), url);
    }
  }
});

test('设计规范的目录、搜索、章节标题和可分享的静态地址一一对应', () => {
  const { light } = JSON.parse(read('site/tokens.json'));
  globalThis.document = { documentElement: {} };
  globalThis.getComputedStyle = () => ({ getPropertyValue: name => light[name] });
  let html;
  try {
    html = renderToStaticMarkup(createElement(Tokens));
  } finally {
    delete globalThis.document;
    delete globalThis.getComputedStyle;
  }
  const ids = Object.keys(tokenSections);
  assert.deepEqual(ids, ['tokens/colors','tokens/type','tokens/spacing','tokens/radii','tokens/shadows','tokens/borders']);
  assert.deepEqual([...html.matchAll(/<section[^>]* id="([^"]+)"/g)].map(match => match[1]), ids);
  assert.equal(html.match(/返回目录/g).length, ids.length);
  for (const [id, [title, description]] of Object.entries(tokenSections)) {
    assert.ok(html.includes('id="' + id + '-title" tabindex="-1">' + title), id);
    assert.deepEqual(destinations.find(d => d[0] === id), [id, title, description]);
    const page = read('site/' + id + '/index.html');
    assert.ok(page.includes('<title>' + title + ' · LimiUI</title>') && page.includes(description));
  }
  assert.match(html, /8px × 1.84 = 14.72px/);
  assert.doesNotMatch(html, /图标库|图标分类|搜索全部图标/);
});

test('图标库使用独立页面，旧章节地址和离线书签仍能打开图标库', () => {
  const html = renderToStaticMarkup(createElement(IconGuide));
  assert.ok(html.includes('图标分类') && html.includes('搜索全部图标'));
  assert.ok(html.includes('复制 SVG'));
  assert.equal(canonicalRoute('tokens/icons'), 'icons');
  assert.equal(routeFor('/tokens/icons/', entries), 'icons');
  assert.equal(pathFor('tokens/icons', entries), '/icons');
  assert.match(read('site/tokens/icons/index.html'), /rel="canonical" href="https:\/\/ui\.limi\.art\/icons"/);
  assert.ok(read('site/icons/index.html').includes('<title>图标库 · LimiUI</title>'));
  const index = read('site/llms.txt');
  assert.ok(index.includes('[图标库](/icons)'));
  assert.ok(!index.includes('/tokens/icons'));
});

test('图标库共用选中底板，悬停底色和名称双向过渡，预览不从透明开始', () => {
  const html = renderToStaticMarkup(createElement(IconGuide));
  const grid = html.match(/<div class="icon-samples limi-nav-track"[^>]*>(.*?)<\/div>/s)?.[1];
  assert.ok(grid);
  assert.equal(grid.match(/aria-pressed="true"/g)?.length, 1);
  const css = read('index.html').match(/<style>([\s\S]*?)<\/style>/)[1];
  assert.match(css, /\.icon-samples::before\s*\{[^}]*background-color: var\(--limi-selected\)/);
  assert.doesNotMatch(css, /\.icon-samples button\[aria-pressed=true\]\s*\{[^}]*background/);
  assert.match(css, /\.icon-samples button\s*\{[^}]*transition: background-color var\(--docs-response\)/);
  assert.match(css, /\.icon-samples code\s*\{[^}]*transition: opacity var\(--docs-response\)/);
  assert.doesNotMatch(css, /@starting-style\s*\{[^{}]*\.icon-preview[^{]*\{[^}]*opacity:\s*0/);
});

test('直接访问和重复定位章节只滚动到目标，返回目录与无效地址才回顶', () => {
  const events = [];
  const heading = { focus: options => events.push(['focus', options.preventScroll]) };
  const view = {
    scrollTo: (x, y) => events.push(['top', x, y]),
    document: {
      getElementById: id => id in tokenSections ? {
        scrollIntoView: options => events.push([id, options.block]),
        querySelector: selector => selector === 'h2' ? heading : null,
      } : null,
      querySelector: selector => ['.token-index', '.block-detail h2'].includes(selector) ? heading : null,
    },
  };
  for (const id of [...Object.keys(tokenSections), 'tokens/borders']) {
    positionPage(id, view);
    assert.deepEqual(events.splice(0), [[id, 'start'], ['focus', true]]);
  }
  positionPage('blocks/chat', view);
  assert.deepEqual(events.splice(0), [['top', 0, 0], ['focus', true]]);
  positionPage('tokens', view);
  assert.deepEqual(events.splice(0), [['top', 0, 0], ['focus', true]]);
  positionPage('tokens/missing', view);
  assert.deepEqual(events, [['top', 0, 0]]);
});

test('搜索弹层退场后聚焦选中的章节，快速反向不会把焦点送回旧章节', () => {
  const dialog = new EventTarget();
  const focused = [];
  const view = { document: {
    getElementById: id => ({ scrollIntoView() {}, querySelector: () => ({ focus: () => focused.push(id) }) }),
    querySelector: selector => selector.startsWith('dialog') ? dialog : null,
  } };
  const cancel = positionPage('tokens/spacing', view);
  cancel();
  positionPage('tokens/borders', view);
  assert.deepEqual(focused, []);
  dialog.dispatchEvent(new Event('close'));
  assert.deepEqual(focused, ['tokens/borders']);
});
