import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import * as ui from '../../build/ui/package/index.js';

const items = [
  { value: 'audio', label: '音频', content: '音频用量', disabled: true },
  { value: 'image', label: '图像', content: '图像用量' },
  { value: 'text', label: '文本', content: '文本用量' },
];

// 校验双向关联，不依赖 React 的 useId 编号格式。
function checkPanels(html, role, attribute, selected) {
  const buttons = html.match(/<button [^>]+>/g);
  const panels = html.match(new RegExp(`<div role="${role}"[^>]+>`, 'g'));
  assert.equal(buttons.length, items.length);
  assert.equal(panels.length, items.length);
  for (const [i, button] of buttons.entries()) {
    const id = button.match(/ id="([^"]+)"/)[1];
    const target = button.match(/aria-controls="([^"]+)"/)[1];
    assert.ok(panels[i].includes(`id="${target}"`));
    assert.ok(panels[i].includes(`aria-labelledby="${id}"`));
    assert.ok(button.includes(`${attribute}="${selected === i}"`));
    if (role === 'region') {
      assert.ok(panels[i].includes(`aria-hidden="${selected !== i}"`));
    } else {
      assert.equal(panels[i].includes('hidden=""'), selected !== i);
    }
    assert.equal(button.includes('disabled=""'), !!items[i].disabled);
  }
}

test('面包屑区分原生链接、本地操作和当前页，当前页不可重复导航', () => {
  const html = render(h(ui.Breadcrumb, {
    items: [{ label: '首页', href: '/' }, { label: '项目' }, { label: '详情', href: '/detail' }],
    onSelect() {}, separator: '›',
  }));
  assert.match(html, /<nav aria-label="面包屑"/);
  assert.match(html, /<a href="\/">首页<\/a>/);
  assert.match(html, /<button type="button">项目<\/button>/);
  assert.match(html, /aria-current="page">详情/);
  assert.doesNotMatch(html, /href="\/detail"/);
  assert.equal(html.match(/aria-hidden="true"[^>]*>›/g).length, 2);
});

test('标签页跳过禁用项，受控值优先，选项与面板一一关联', () => {
  const tabs = props => render(h(ui.Tabs, { label: '用量', items, ...props }));
  const html = tabs({ defaultValue: 'audio' });
  assert.match(html, /role="tablist" aria-label="用量"/);
  assert.match(html, /aria-selected="true"[^>]*tabindex="0">图像/i);
  checkPanels(html, 'tabpanel', 'aria-selected', 1);
  checkPanels(tabs({ value: 'text', defaultValue: 'image' }), 'tabpanel', 'aria-selected', 2);
  assert.doesNotMatch(tabs({ items: [items[0]] }), /aria-selected="true"/);
});

test('服务端直接提供选中态，指示器测量延后至浏览器布局完成', () => {
  const tabs = render(h(ui.Tabs, { label: '用量', items }));
  const segments = render(h(ui.SegmentedControl, { label: '用量', options: items, value: 'image', onChange() {} }));
  assert.match(tabs, /aria-selected="true"/);
  assert.match(segments, /aria-pressed="true"/);
  assert.doesNotMatch(tabs + segments, /data-indicator|--limi-indicator-/);
});

test('分页校正越界页码并禁用边界按钮，无有效页数时不渲染', () => {
  const pages = (count, page) => render(h(ui.Pagination, { count, page, onChange() {} }));
  for (const count of [-1, 0, 2.5, NaN, Infinity]) assert.equal(pages(count, 1), '');
  const first = pages(5, -3);
  assert.match(first, /aria-label="上一页"[^>]*disabled=""/);
  assert.match(first, /aria-current="page">1</);
  const last = pages(5, 10);
  assert.match(last, /aria-label="下一页"[^>]*disabled=""/);
  assert.match(last, /aria-current="page">5</);
  const middle = pages(999, 50);
  assert.deepEqual([...middle.matchAll(/>(\d+)<\/button>/g)].map(match => match[1]), ['1', '50', '999']);
  assert.equal(middle.match(/…/g).length, 2);
});

test('折叠面板仅展开指定项，受控 null 可收起所有面板', () => {
  const accordion = props => render(h(ui.Accordion, { items, defaultValue: 'text', ...props }));
  checkPanels(accordion(), 'region', 'aria-expanded', 2);
  checkPanels(accordion({ value: 'image' }), 'region', 'aria-expanded', 1);
  checkPanels(accordion({ value: null }), 'region', 'aria-expanded', -1);
});

test('分隔线默认水平，纯装饰模式隐藏语义', () => {
  assert.match(render(h(ui.Separator)), /role="separator" aria-orientation="horizontal"/);
  assert.match(render(h(ui.Separator, { orientation: 'vertical' })), /aria-orientation="vertical"/);
  const decorative = render(h(ui.Separator, { decorative: true }));
  assert.match(decorative, /role="none"/);
  assert.doesNotMatch(decorative, /aria-orientation/);
});

test('步骤条区分只读和可点击状态，全部完成时不再标记当前步骤', () => {
  const steps = props => render(h(ui.Steps, { items: ['创建', '配置', '发布'], ...props }));
  const progress = steps({ current: 1 });
  assert.equal(progress.match(/data-done="true"/g).length, 1);
  assert.equal(progress.match(/aria-current="step"/g).length, 1);
  assert.doesNotMatch(progress, /<button/);
  const complete = steps({ current: 3, onChange() {} });
  assert.equal(complete.match(/data-done="true"/g).length, 3);
  assert.equal(complete.match(/<button type="button"/g).length, 3);
  assert.doesNotMatch(complete, /aria-current/);
  for (const html of [progress, complete]) {
    assert.equal(html.match(/pathLength="1"/g).length, 3);
    assert.equal(html.match(/class="limi-step-marker" aria-hidden="true"/g).length, 3);
  }
});
