import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import * as ui from '../../build/ui/package/index.js';

test('对话气泡标明发言者和生成状态，保留已生成的消息内容', () => {
  const reply = render(h(ui.Bubble, { loading: true }, '正在整理'));
  assert.match(reply, /aria-label="助手"/);
  assert.match(reply, /aria-busy="true"/);
  assert.match(reply, /正在整理/);
  assert.doesNotMatch(reply, /data-appear="true"/);
  assert.match(render(h(ui.Bubble, { appear: true }, '新消息')), /data-appear="true"/);
  const message = render(h(ui.Bubble, { speaker: 'user', label: '小林' }, '会议记录'));
  assert.match(message, /aria-label="小林"/);
  assert.match(message, /limi-bubble-user/);
  assert.doesNotMatch(message, /aria-busy="true"/);
});

test('气泡摘要使用细线箭头，折叠保留正文且受控状态优先', () => {
  const bubble = props => render(h(ui.Bubble, { summary: '待办', ...props }, '周三确认排期'));
  const closed = bubble({});
  assert.doesNotMatch(closed, /<details|<summary/);
  assert.match(closed, /<button type="button" aria-controls="([^"]+)" aria-expanded="false".*待办.*limi-ai-chevron.*fill="none".*<div id="\1" class="limi-ai-details" aria-hidden="true".*周三确认排期/);
  assert.match(bubble({ defaultOpen: true }), /aria-expanded="true".*aria-hidden="false"/);
  assert.match(bubble({ open: false, defaultOpen: true }), /aria-expanded="false"/);
  assert.doesNotMatch(render(h(ui.Bubble, null, '普通消息')), /aria-expanded|limi-ai-chevron/);
});

test('消息输入框忽略空白文本，生成中仅在可取消时提供停止操作', () => {
  const sender = props => render(h(ui.Sender, { onSubmit() {}, ...props }));
  assert.match(sender({ value: '  ' }), /<button[^>]*disabled=""/);
  const ready = sender({ defaultValue: '写一篇周报' });
  assert.match(ready, /<textarea[^>]*>写一篇周报<\/textarea>/);
  assert.match(ready, /<button[^>]*type="button"[^>]*aria-label="发送"/);
  assert.match(ready, /<rect data-visible="false"[^>]*><\/rect><path data-visible="true"/);
  assert.doesNotMatch(ready, /disabled=""/);
  assert.match(sender({ value: '下一条', loading: true }), /<button[^>]*disabled=""/);
  const stop = sender({ loading: true, onCancel() {} });
  assert.match(stop, /aria-label="停止生成"/);
  assert.match(stop, /<rect data-visible="true"[^>]*><\/rect><path data-visible="false"/);
  assert.doesNotMatch(stop, /disabled=""/);
  assert.match(sender({ disabled: true }), /<textarea[^>]*disabled=""/);
});

test('提示集使用有名称的按钮组，保留各个选项的禁用状态', () => {
  const html = render(h(ui.Prompts, {
    label: '快捷指令', onSelect() {},
    items: [{ value: 'edit', label: '改写' }, { value: 'translate', label: '翻译', disabled: true }],
  }));
  assert.match(html, /role="group" aria-label="快捷指令"/);
  assert.equal(html.match(/type="button"/g).length, 2);
  assert.equal(html.match(/disabled=""/g).length, 1);
  assert.match(html, /<button[^>]*disabled=""[^>]*><span>翻译<\/span>/);
});

test('会话列表只标记当前会话，未传值时没有默认选中项', () => {
  const items = [{ value: 'a', label: '周报' }, { value: 'b', label: '会议' }];
  const list = value => render(h(ui.Conversations, { items, value, onChange() {} }));
  assert.doesNotMatch(list(), /aria-current=/);
  const current = list('b');
  assert.equal(current.match(/aria-current="true"/g).length, 1);
  const selected = current.split('</button>').find(button => button.includes('aria-current="true"'));
  assert.match(selected, /会议/);
});

test('附件列表只读时不显示操作，开放选择后使用原生文件控件', () => {
  const items = [{ name: '纪要.pdf', size: 10240 }];
  const readonly = render(h(ui.Attachments, { items }));
  assert.match(readonly, /纪要\.pdf/);
  assert.match(readonly, /10 KB/);
  assert.match(readonly, /data-ready="false"/);
  assert.doesNotMatch(readonly, /<button|<input/);
  const editable = render(h(ui.Attachments, { items, accept: '.pdf', onAdd() {}, onRemove() {} }));
  assert.match(editable, /<input[^>]*type="file"/);
  assert.match(editable, /multiple=""/);
  assert.match(editable, /accept="\.pdf"/);
  assert.match(editable, /aria-label="移除 纪要\.pdf"/);
});
