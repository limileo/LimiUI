import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { LimiProvider, useLimiLocale, DatePicker, PasswordInput, Sender, PermissionPicker, ReasoningPicker, ToolApproval } from '../../build/ui/package/index.js';
import { FileQueue } from '../../build/ui/package/blocks.js';
import { sitePaths } from '../../scripts/site-url.mjs';

const en = node => render(h(LimiProvider, { locale: 'en-US' }, node));

test('built-in locale defaults to Chinese and uses the closest provider', () => {
  assert.match(render(h(DatePicker)), /选择日期/);
  const html = en(h('section', null,
    h(DatePicker, { defaultValue: '2028-01-09', name: 'date' }),
    h(LimiProvider, { locale: 'zh-CN' }, h(PasswordInput)),
    h(PasswordInput)));
  assert.match(html, /January 9, 2028/);
  assert.match(html, /value="2028-01-09"/);
  assert.match(html, /显示密码/);
  assert.match(html, /Show password/);
  assert.match(render(h(Sender)), /aria-label="发送"/);
});

test('locale changes accessible names and approval actions without translating application text', () => {
  const html = en(h('section', null,
    h(Sender, { defaultValue: '关闭', placeholder: '自定义输入' }),
    h(ToolApproval, { title: '可以读取文件吗？' }),
    h(PermissionPicker, { value: 'read' }),
    h(ReasoningPicker, { value: 'high' })));
  for (const text of ['aria-label="Send"', '关闭', '自定义输入', '可以读取文件吗？', 'Allow once', 'Session permissions', 'Reasoning effort']) {
    assert.ok(html.includes(text), text);
  }
});

test('block entry and its components share locale context with the package entry', () => {
  const html = en(h(FileQueue, {
    items: [{ id: '1', name: '提案.xlsx', state: 'error', size: 250 }],
    onRetry() {},
  }));
  for (const text of ['File queue', '提案.xlsx', 'Upload failed', 'Retry']) assert.ok(html.includes(text), text);
});

test('message overrides support placeholders and locale fallback without leaking across renders', () => {
  function Example() {
    const { locale, t } = useLimiLocale();
    return h('p', null, locale, ' ', t('移除 {0}', '项目'), ' ', t('关闭'));
  }
  const html = render(h(LimiProvider, { locale: 'en-US', messages: { '移除 {0}': 'Discard {0}' } }, h(Example)));
  assert.match(html, /en-US Discard 项目 Close/);
  assert.match(en(h(Example)), /en-US Remove 项目 Close/);
  const partial = en(h(LimiProvider, { messages: { '关闭': 'Dismiss' } }, h(Example)));
  assert.match(partial, /en-US Remove 项目 Dismiss/);
});

test('published typography covers both languages and retains the default scale', () => {
  const { light, typography } = JSON.parse(readFileSync('build/ui/site/tokens.json', 'utf8'));
  const zh = typography['zh-CN'];
  const en = typography['en-US'];
  assert.deepEqual(Object.keys(en).sort(), Object.keys(zh).sort());
  assert.equal(light['--limi-font-body'], zh['--limi-font-body']);
  assert.match(zh['--limi-font-body'], /1\.72/);
  assert.match(en['--limi-font-body'], /1\.55/);
});

test('root and project paths keep assets and navigation local', () => {
  for (const base of ['', '/', '/LimiUI/', '/org/ui']) {
    const result = sitePaths(base);
    assert.equal(result.path('/icons'), base.replace(/\/$/, '') + '/icons');
  }
  for (const path of ['../ui', '//example.org', '/a/../b', '/x?a', '/x#y', '/a"b']) {
    assert.throws(() => sitePaths(path), /LIMI_BASE_PATH/);
  }
  for (const file of ['package.json', 'ui/package.json']) {
    assert.equal(JSON.parse(readFileSync(file, 'utf8')).homepage, 'https://ui.limi.art');
  }
});

test('English catalogs and rendered demos cover every component and block without changing deep links', async () => {
  const original = await import('../../build/ui/types/public.mjs');
  async function readEnglishCatalog() {
    const previous = globalThis.window;
    try {
      globalThis.window = { location: { search: '?lang=en' } };
      return await import('../../build/ui/types/public.mjs?lang=en');
    } finally {
      if (previous === undefined) delete globalThis.window;
      else globalThis.window = previous;
    }
  }
  const catalog = await readEnglishCatalog();
  assert.equal(catalog.entries.length, 89);
  assert.equal(catalog.blockCatalog.length, 14);
  assert.equal(catalog.destinations.filter(([id]) => id.startsWith('templates/')).length, 12);
  for (const group of ['entries', 'groups', 'blockCatalog', 'tasks']) {
    const key = group === 'tasks' ? 'target' : 'id';
    assert.deepEqual(catalog[group].map(item => item[key]), original[group].map(item => item[key]));
    for (const item of catalog[group]) {
      for (const label of [item.title, item.description, ...(item.props ?? []).flat()]) {
        if (label != null) assert.doesNotMatch(label, /\p{Script=Han}/u, item[key]);
      }
    }
  }
  // Render the actual example exports with their own bundled context. Include
  // hidden labels, form values, chart summaries and other accessibility text.
  for (const demo of [...catalog.entries, ...catalog.blocks, ...catalog.recipes]) {
    const html = render(h(catalog.LimiProvider, { locale: 'en-US' }, h(demo.Demo)));
    const leftover = html.match(/[\p{Script=Han}，。！？：、「」《》]+/gu);
    assert.equal(leftover, null, `${demo.id} contains untranslated content ${leftover?.join(' ')}`);
  }
  for (const catalogItem of [original, catalog]) {
    const sample = id => {
      const Demo = catalogItem.entries.find(demo => demo.id === id).Demo;
      return render(h(catalogItem.LimiProvider, { locale: catalogItem === catalog ? 'en-US' : 'zh-CN' }, h(Demo)));
    };
    if (catalogItem === catalog) {
      assert.match(sample('switch'), /Stream responses.*Web search.*Deep thinking/s);
      assert.match(sample('avatar'), /Xiao Liu/);
      assert.match(sample('segmented-control'), /Day.*Week.*Month/s);
    } else {
      assert.match(sample('switch'), /流式输出.*联网搜索.*深度思考/s);
      assert.match(sample('avatar'), /刘晓/);
      assert.match(sample('segmented-control'), /日.*周.*月/s);
    }
  }
  for (const [id, title, description] of catalog.destinations) {
    assert.doesNotMatch(title + description, /\p{Script=Han}/u, id);
  }
  assert.deepEqual(catalog.destinations.map(([id]) => id), original.destinations.map(([id]) => id));
});
