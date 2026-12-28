import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { PermissionPicker, ReasoningPicker, Sender, VoiceInput } from '../../build/ui/package/index.js';
import { AIComposer } from '../../build/ui/package/blocks.js';

const unexpected = () => assert.fail('不得在渲染时触发请求或切换选项');
const options = html => html.match(/role="option"/g) ?? [];
const button = html => html.match(/<button[^>]*aria-label="发送"[^>]*>/)[0];

test('权限默认只有只读和工作区，完全访问需显式开放且确认框默认关闭', () => {
  const props = { value: 'read-only', onChange: unexpected };
  const html = render(h(PermissionPicker, props));
  assert.equal(options(html).length, 2);
  assert.match(html, /aria-label="会话权限 只读"/);
  assert.doesNotMatch(html, /<select/);
  const full = render(h(PermissionPicker, { ...props, allowFullAccess: true }));
  assert.equal(options(full).length, 3);
  assert.match(full, /<dialog[^>]*data-state="closed"/);
  assert.equal(full.match(/aria-selected="true"/g).length, 1);
});

test('推理滑块按模型的可用档位定位，并显示可读档名', () => {
  const props = { value: 'medium', onChange: unexpected };
  const html = render(h(ReasoningPicker, { ...props, efforts: ['medium', 'low'] }));
  assert.equal(options(html).length, 0);
  assert.match(html, /aria-haspopup="dialog".*aria-label="推理强度 中"/);
  assert.match(html, /role="slider".*data-variant="steps".*aria-valuemax="1".*aria-valuenow="1".*aria-valuetext="中"/);
  assert.doesNotMatch(html, /极高/);
  assert.equal(html.match(/class="limi-slider-mark"/g).length, 2);
  const inline = render(h(ReasoningPicker, { ...props, variant: 'inline', defaultEffort: 'high' }));
  assert.match(inline, /title="恢复默认档位 · 高"/);
  assert.equal(inline.match(/class="limi-slider-mark"/g).length, 4);
  assert.doesNotMatch(inline, /role="dialog"|type="range"/);
  assert.match(render(h(ReasoningPicker, { ...props, efforts: ['medium'] })), /role="slider".*aria-disabled="true"/);
  assert.match(render(h(ReasoningPicker, { ...props, efforts: [] })), /<button[^>]+disabled/);
});

test('图标式录音按需启用，等待回复时保留停止操作', () => {
  const props = { defaultValue: '草稿', onSubmit: unexpected };
  assert.doesNotMatch(render(h(Sender, props)), /limi-dictation/);
  const html = render(h(Sender, { ...props, voice: { transcribe: unexpected, onRecord: unexpected } }));
  assert.match(html, /data-variant="icon" data-phase="idle"/);
  assert.match(html, /aria-label="开始语音输入"/);
  assert.match(render(h(VoiceInput, { variant: 'icon', buttonLabel: '听写' })), /aria-label="听写"/);
  const busy = render(h(Sender, { ...props, voice: true, loading: true, onCancel: unexpected }));
  assert.doesNotMatch(busy, /limi-dictation/);
  assert.match(busy, /aria-label="停止生成"/);
});

test('智能输入栏可组合权限、模型、推理、用量和语音，阻止失效选项提交', () => {
  const props = {
    defaultValue: '准备发送', onSubmit: unexpected, voice: true,
    models: [{ id: 'pro', name: 'Pro' }], model: 'pro', onModelChange: unexpected,
    reasoning: { value: 'high', onChange: unexpected },
    permission: { value: 'workspace', onChange: unexpected },
    context: { used: 15, limit: 100 },
  };
  const html = render(h(AIComposer, props));
  assert.equal(html.match(/role="combobox"/g).length, 2);
  assert.match(html, /aria-label="推理强度 高 Pro".*role="dialog".*aria-label="选择模型 Pro".*role="slider"/);
  assert.match(html, /role="meter"/);
  assert.match(html, /limi-dictation/);
  assert.doesNotMatch(button(html), /disabled/);
  assert.match(button(render(h(AIComposer, { ...props, reasoning: { ...props.reasoning, efforts: ['low'] } }))), /disabled/);
  assert.match(button(render(h(AIComposer, { ...props, permission: { ...props.permission, value: 'full-access' } }))), /disabled/);
});

test('工作区栏把用量移到编辑器上方，保留单个输入区和提交按钮，生成时锁定设置', () => {
  const props = { onSubmit: unexpected, context: { used: 20, limit: 100 } };
  const plain = render(h(AIComposer, props));
  assert.doesNotMatch(plain, /limi-workspace-bar/);
  assert.match(plain, /limi-sender-footer.*role="meter"/);
  const workspace = {
    device: { items: [{ id: 'local', name: '本机' }], value: 'local', onChange: unexpected },
    project: { items: [{ id: 'app', name: '示例' }], value: 'app', onChange: unexpected },
    options: [{ id: 'guide', label: '附带项目说明', checked: true, onChange: unexpected }],
  };
  const html = render(h(AIComposer, { ...props, workspace }));
  assert.match(html, /limi-workspace-bar.*aria-label="运行设备 本机".*aria-label="项目目录 示例".*aria-label="更多工作区选项".*role="switch".*role="meter".*<textarea/);
  for (const pattern of [/role="meter"/g, /<textarea/g, /aria-label="发送"/g]) {
    assert.equal(html.match(pattern)?.length, 1);
  }
  const busy = render(h(AIComposer, { ...props, workspace, loading: true, onCancel: unexpected }));
  const triggers = busy.match(/<button[^>]+aria-label="(?:运行设备 本机|项目目录 示例|更多工作区选项)"[^>]*>/g);
  assert.equal(triggers?.length, 3);
  for (const trigger of triggers) assert.match(trigger, /disabled/);
  assert.match(busy, /aria-label="停止生成"/);
});

test('推理光效仅在已选轨道绘制，色阶取决于模型的可用档位', () => {
  const props = { value: 'high', onChange: unexpected, variant: 'inline' };
  for (const [efforts, stops] of [[undefined, '0,1,2,3'], [['low', 'high'], '0,2'], [['high', 'low'], '0,2']]) {
    const html = render(h(ReasoningPicker, { ...props, efforts }));
    assert.match(html, /aria-valuetext="高"/);
    const canvas = html.match(/class="limi-slider-fill">(<canvas[^>]*>)/)?.[1];
    assert.ok(canvas?.includes('data-stops="' + stops + '"'));
    assert.match(canvas, /class="limi-effort-particles"[^>]*aria-hidden="true"/);
    assert.doesNotMatch(canvas, /tabindex/);
  }
  const limited = render(h(ReasoningPicker, { ...props, value: 'medium', efforts: ['low', 'medium'] }));
  assert.match(limited, /data-stops="0,1"/);
  assert.doesNotMatch(render(h(ReasoningPicker, { ...props, efforts: [] })), /limi-effort-particles/);
});
