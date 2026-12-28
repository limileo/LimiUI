import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { Artifact, ContextUsage, MessageList, MessageQuote, ModelPicker } from '../../build/ui/package/index.js';

test('消息记录可聚焦，引用仅在提供回调时显示对应操作', () => {
  const quote = { text: '保留正文' };
  const log = render(h(MessageList, { busy: true, maxHeight: '50vh' }, h(MessageQuote, quote)));
  assert.match(log, /role="log".*aria-busy="true".*max-height:50vh/);
  assert.match(log, /保留正文/);
  assert.doesNotMatch(log, /取消引用|回到原消息/);
  assert.match(render(h(MessageQuote, { ...quote, onRemove() {}, onJump() {} })), /回到原消息.*取消引用/);
});

test('消息只在滚动区内部限宽，跳转按钮保留在滚动区外', () => {
  for (const [width, expected] of [[640, '640px'], ['44rem', '44rem'], [undefined, '']]) {
    const html = render(h(MessageList, { maxHeight: 450, contentMaxWidth: width }, '正文'));
    const innerStyle = expected ? ' style="max-width:' + expected + '"' : '';
    assert.ok(html.includes('style="max-height:450px"><div' + innerStyle + '>正文</div></div><button'));
    assert.equal((html.match(/max-width:/g) ?? []).length, expected ? 1 : 0);
  }
});

test('模型选择器可读出当前值，没有可选模型时禁用', () => {
  const model = { id: 'default', name: '默认' };
  const html = render(h(ModelPicker, { items: [model], value: model.id, onChange() {} }));
  assert.match(html, /role="combobox".*选择模型 默认.*aria-expanded="false"/);
  assert.match(html, /role="option".*aria-selected="true"/);
  assert.match(render(h(ModelPicker, { items: [{ ...model, disabled: true }], value: '', onChange() {} })), /<button[^>]*disabled/);
});

test('推荐色跟随模型标签，独立于当前选中项和展示方式', () => {
  const items = [
    { id: 'auto', name: '自动选择', badge: '推荐' },
    { id: 'pro', name: 'Pro', badge: '测试版' },
    { id: 'fast', name: 'Fast', badge: 'Best', badgeTone: 'recommended' },
  ];
  for (const variant of ['list', 'segmented']) {
    for (const value of ['auto', 'pro']) {
      const html = render(h(ModelPicker, { items, variant, value, onChange() {} }));
      assert.match(html, /limi-badge-recommended limi-model-tag">推荐</);
      assert.match(html, /limi-badge-recommended limi-model-tag">Best</);
      assert.match(html, /limi-badge-neutral limi-model-tag">测试版</);
    }
  }
});

test('上下文用量支持超限和未知状态，不显示虚假的百分比', () => {
  const meter = (used, limit) => render(h(ContextUsage, { used, limit, compact: true }));
  assert.match(meter(100, 400), /aria-valuenow="100".*25%/);
  assert.match(meter(1024, 512), /aria-valuenow="512".*1,024 \/ 512 tokens.*100%/);
  assert.match(meter(999, 1000), /99%/);
  assert.match(meter(-3, 512), /aria-valuenow="0"/);
  for (const html of [meter(NaN, 120), meter(1, 0)]) {
    assert.match(html, /用量未知/);
    assert.doesNotMatch(html, /NaN|Infinity|aria-valuenow/);
  }
});

test('上下文用量仅在有明细时提供带矢量箭头的折叠按钮', () => {
  const usage = props => render(h(ContextUsage, { used: 46080, limit: 65536, ...props }));
  assert.doesNotMatch(usage({ compact: true }), /<button|limi-ai-chevron/);
  assert.doesNotMatch(usage({ inputTokens: -1, outputTokens: NaN }), /<button|limi-ai-chevron/);
  for (const props of [{ inputTokens: 0 }, { outputTokens: 12 }, { estimatedCost: '¥0.46' }]) {
    const html = usage(props);
    assert.doesNotMatch(html, /<summary|⌄/);
    assert.match(html, /<button type="button" aria-controls="([^"]+)" aria-expanded="false".*46,080.*<svg class="limi-ai-chevron".*<div id="\1" class="limi-ai-details" aria-hidden="true"/);
  }
});

test('生成结果预览按文本呈现代码，不解释 HTML', () => {
  const props = { title: 'demo.html', code: '<script>alert(1)</script>' };
  const source = render(h(Artifact, props));
  assert.doesNotMatch(source, /<script|role="tab"|下载 demo/);
  assert.match(source, /&lt;script&gt;/);
  const preview = render(h(Artifact, { ...props, preview: '预览内容', onDownload() {} }));
  assert.match(preview, /下载 demo.html.*role="tab".*预览内容/);
});
