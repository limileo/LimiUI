import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement as h, Fragment } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { Select, ModelPicker } from '../../build/ui/package/index.js';

const option = (text, props) => h('option', props, text);

test('选择器与模型选择器共用下拉面板，对勾只标记当前值', () => {
  const select = render(h(Select, { 'aria-label': '类型', name: 'type', defaultValue: 'image', required: true },
    option('对话', { value: 'chat' }), option('图像', { value: 'image' })));
  const picker = render(h(ModelPicker, { items: [{ id: 'chat', name: '对话' }, { id: 'image', name: '图像' }],
    value: 'image', onChange() {} }));
  for (const markup of [select, picker]) {
    const trigger = markup.match(/<button.*?<\/button>/)?.[0];
    const controls = trigger?.match(/aria-controls="([^"]+)"/)?.[1];
    assert.match(trigger, /role="combobox".*aria-expanded="false".*图像/);
    assert.ok(controls && markup.includes('id="' + controls + '" role="listbox"'));
    assert.equal((markup.match(/aria-selected="true"/g) ?? []).length, 1);
    assert.match(markup, /role="option" aria-selected="true"[^>]*><span>图像<\/span><svg/);
  }
  assert.match(select, /<select[^>]*name="type"[^>]*aria-hidden="true"[^>]*tabindex="-1"[^>]*required=""/);
  assert.match(select, /<option value="image" selected=""/);
});

test('选择器处理分组禁用、隐藏选项、文本值、空值与标签关联', () => {
  const html = render(h(Select, { id: 'type', value: '图像', onChange() {} },
    option('不展示', { hidden: true }),
    h('optgroup', { label: '暂停服务', disabled: true }, option('视频')),
    h(Fragment, null, option('图像', { label: '生成图像' }))));
  const custom = html.split('<select')[0];
  assert.match(custom, /<button[^>]*id="type"[^>]*><span>生成图像/);
  assert.match(custom, /role="group" aria-label="暂停服务".*aria-disabled="true"[^>]*><span>视频/);
  assert.doesNotMatch(custom, /不展示/);
  assert.match(render(h(Select, null, option('暂停', { disabled: true }))), /<button[^>]*disabled/);
  assert.match(render(h(Select)), /<button[^>]*disabled/);
  assert.match(render(h(Select, { defaultValue: '' }, option('默认'), option('全部', { value: '' }))),
    /<button[^>]*><span>全部/);
});

test('选择器使用中性高亮、浮层投影和行间距，系统表单字段不接收指针', () => {
  const styles = readFileSync(new URL('../../build/ui/package/styles.css', import.meta.url), 'utf8');
  const rule = selector => styles.split('\n  ' + selector + ' {')[1]?.split('\n  }')[0] ?? '';
  const field = rule('.limi-select-root > .limi-select-field');
  assert.match(field, /pointer-events: none;/);
  assert.match(field, /opacity: 0;/);
  assert.match(rule('.limi-listbox'), /box-shadow: var\(--limi-shadow-floating\)/);
  const row = '.limi-listbox [role="option"]';
  assert.match(rule(row), /var\(--limi-row-inset\)/);
  assert.match(rule(row + '[aria-selected="true"]'), /var\(--limi-highlight\)/);
  assert.match(rule(row + '[data-active="true"]'), /var\(--limi-soft\)/);
});
