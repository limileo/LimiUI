import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import * as ui from '../../build/ui/package/index.js';

test('欢迎区可替换图标、描述和操作，不要求输入框', () => {
  const welcome = render(h(ui.Welcome, { title: '新对话' }));
  assert.match(welcome, /<svg.*<h2>新对话<\/h2>/);
  assert.match(welcome, /aria-label="新对话"/);
  assert.match(welcome, /limi-welcome-mark.*aria-hidden="true".*viewBox="0 0 224 160"/);
  for (const part of ['tilt', 'look', 'blink', 'reply']) assert.ok(welcome.includes('data-part="' + part + '"'));
  const custom = render(h(ui.Welcome, { title: '你好', icon: null, description: h('b', null, '摘要') }, '示例'));
  assert.match(custom, /<b>摘要<\/b>.*示例/);
  assert.doesNotMatch(custom, /<svg/);
});

test('欢迎区可使用页面标题和自定义形象，多实例保持独立的渐变与开场选项', () => {
  const custom = render(h(ui.Welcome, { title: '写点什么', heading: 'h1', icon: h('span', null, '头像') },
    h(ui.Prompts, { items: [{ value: 'idea', label: '找灵感' }], onSelect() {} })));
  assert.match(custom, /头像.*<h1>写点什么<\/h1>.*<button.*找灵感/);
  assert.doesNotMatch(custom, /limi-welcome-mark|limi-welcome-description/);
  const pair = render(h('main', null, h(ui.Welcome, { title: '甲' }), h(ui.Welcome, { title: '乙' })));
  const screens = [...pair.matchAll(/id="([^"]+-screen)"/g)].map(match => match[1]);
  assert.equal(new Set(screens).size, 2);
  for (const id of screens) assert.ok(pair.includes('url(#' + id + ')'));
});

test('建议追问空列表不占空间，非空时使用独立按钮', () => {
  const suggestions = items => render(h(ui.Suggestion, { items, onSelect() {} }));
  assert.equal(suggestions([]), '');
  const options = suggestions(['列出步骤', '<下一步>']);
  assert.equal(options.match(/<button type="button"/g).length, 2);
  assert.match(options, /列出步骤.*&lt;下一步&gt;/);
});

test('消息操作按回调显示按钮，空文本禁止复制，支持嵌入评价', () => {
  const empty = render(h(ui.MessageActions, { text: '' }));
  assert.match(empty, /aria-label="复制"[^>]*disabled/);
  assert.doesNotMatch(empty, /重新生成|编辑/);
  const actions = render(h(ui.MessageActions, { text: '内容', onEdit() {}, onRetry() {} }, h(ui.Feedback)));
  assert.match(actions, /复制.*重新生成.*编辑.*评价回答/);
  assert.doesNotMatch(actions, /disabled/);
});

test('评价区分未传值与显式撤回，禁用时保留选中状态', () => {
  const feedback = props => render(h(ui.Feedback, { defaultValue: 'up', ...props }));
  assert.match(feedback(), /aria-label="有帮助" aria-pressed="true"/);
  assert.doesNotMatch(feedback({ value: null }), /aria-pressed="true"/);
  const down = feedback({ value: 'down', disabled: true });
  assert.match(down, /aria-label="没有帮助" aria-pressed="true"/);
  assert.equal(down.match(/disabled/g).length, 2);
});

test('回答版本从 1 开始，首尾、空列表和无效索引均不会越界', () => {
  const branch = (current, total = 3) => render(h(ui.MessageBranch, { current, total, onChange() {} }));
  assert.match(branch(-1), /aria-label="上一版" disabled=.*1 \/ 3/);
  assert.match(branch(10), /3 \/ 3.*aria-label="下一版" disabled=/);
  assert.doesNotMatch(branch(2), /disabled/);
  assert.equal(branch(1, 0).match(/disabled/g).length, 2);
  assert.equal(branch(1, 1).match(/disabled/g).length, 2);
});

test('文件卡片按状态展示操作，支持未知进度和零字节文件', () => {
  const card = props => render(h(ui.FileCard, {
    name: '记录.txt', size: 1536, onOpen() {}, onRetry() {}, onRemove() {}, ...props,
  }));
  const ready = card();
  assert.match(ready, /打开 记录.txt.*1.5 KB.*移除 记录.txt/);
  assert.doesNotMatch(ready, /重新上传/);
  assert.match(card({ size: 0 }), /0 B/);
  assert.match(card({ status: 'error' }), /上传失败.*重新上传 记录.txt.*移除 记录.txt/);
  const uploading = card({ status: 'uploading' });
  assert.match(uploading, /role="progressbar"/);
  assert.doesNotMatch(uploading, /aria-valuenow|重新上传|打开/);
  assert.match(card({ status: 'uploading', progress: 130 }), /aria-valuenow="100"/);
  assert.match(card({ status: 'uploading', progress: -3 }), /aria-valuenow="0"/);
});

test('文件预览和移除各自可聚焦，仅就绪且允许打开时提供整卡入口', () => {
  const card = props => render(h(ui.FileCard, { name: '访谈.txt', onOpen() {}, onRemove() {}, ...props }));
  const ready = card();
  assert.match(ready, /<button[^>]+aria-label="打开 访谈.txt".*<\/button><button[^>]+aria-label="移除 访谈.txt"/);
  assert.equal(ready.match(/<svg /g)?.length, 2);
  assert.doesNotMatch(card({ onRemove: undefined }), /移除/);
  for (const props of [{ onOpen: undefined }, { status: 'waiting' }, { status: 'uploading' }, { status: 'error' }]) {
    const html = card(props);
    assert.match(html, /<div class="limi-file-main".*移除 访谈.txt/);
    assert.doesNotMatch(html, /打开 访谈.txt/);
  }
});
