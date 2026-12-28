import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { unzipSync } from 'fflate';
import * as ui from '../../build/ui/package/index.js';
import { AgentProgress, WebSearch } from '../../build/ui/package/blocks.js';

const view = (component, props) => render(h(component, props));
const noop = () => {};
test('必选、前置依赖、重复步骤和空计划均有明确运行边界', () => {
  const a = { id: 'a', title: '检索', selected: false };
  const b = { id: 'b', title: '归纳', selected: true, dependsOn: ['a'] };
  const plan = (items) => view(ui.AgentPlan, { items, onChange: noop, onRun: noop });
  assert.match(plan([a, b]), /请先勾选前置步骤「检索」/);
  assert.match(plan([b, a]), /前置步骤必须排在/);
  assert.match(plan([a, { ...a, title: '另一个' }]), /不同的标识/);
  for (const bad of [[], [a], [a, b], [b, a]]) assert.match(plan(bad), /disabled="">运行计划/);
  const ok = plan([{ ...a, required: true }, b]);
  assert.match(ok, /已选 2 \/ 2/);
  assert.doesNotMatch(ok, /disabled="">运行计划/);
  assert.match(ok, /aria-label="上移归纳"[^>]*disabled/);
});
test('按行和按文字比较均可无损还原两侧，包括重复行、emoji 和大范围替换', async () => {
  const { outputFiles } = await build({
    entryPoints: ['src/components/ui/workflow/edit.tsx'],
    write: false,
    platform: 'node',
    format: 'esm',
    bundle: true,
    jsx: 'automatic',
    external: ['react', 'react/jsx-runtime'],
    outdir: 'build/ui/types',
  });
  const source = outputFiles[0].text
    .replaceAll('"react/jsx-runtime"', JSON.stringify(import.meta.resolve('react/jsx-runtime')))
    .replaceAll('"react"', JSON.stringify(import.meta.resolve('react')));
  const { differences } = await import(
    'data:text/javascript;base64,' + Buffer.from(source).toString('base64')
  );
  for (const [a, b] of [
    ['', ''],
    ['', '标题\n'],
    ['😀中文 · 1', '😀中文 · 2'],
    ['a\nb\na\n', 'a\na\nc\n'],
    ['换行\n', '换行'],
    ['\n\n', '\n'],
    ['开头' + '甲'.repeat(700) + '尾', '开头' + '乙'.repeat(700) + '尾'],
  ]) {
    for (const mode of [true, false]) {
      const pieces = differences(a, b, mode);
      assert.equal(
        pieces
          .filter((p) => p.type !== 'add')
          .map((p) => p.text)
          .join(''),
        a,
      );
      assert.equal(
        pieces
          .filter((p) => p.type !== 'delete')
          .map((p) => p.text)
          .join(''),
        b,
      );
    }
  }
});
test('多文件独立决定，新增代码只按文本展示，折叠可见行不包含隐藏正文', () => {
  const input = { name: 'file', before: '原文', after: '<script>unsafe()</script>' };
  const out = view(ui.DiffView, {
    files: [
      { id: 'a', ...input, decision: 'accept' },
      { id: 'b', ...input, decision: 'reject' },
    ],
    onDecision: noop,
  });
  assert.match(out, /已接受/);
  assert.match(out, /已拒绝/);
  assert.doesNotMatch(out, /<script>/);
  assert.equal((out.match(/撤销/g) || []).length, 2);
  const code = view(ui.CodeBlock, {
    code: 'one\ntwo\nthree',
    filename: 'module.ts',
    lineNumbers: true,
    collapseAfter: 2,
  });
  assert.match(code, /module\.ts/);
  assert.match(code, /data-n="2"/);
  assert.match(code, /展开其余 1 行/);
  assert.doesNotMatch(code, /three/);
});
test('初始录音、偏好及额度组件无外部副作用，费用未知时不展示估价', () => {
  const fail = () => {
    throw Error('render must be pure');
  };
  const voice = view(ui.VoiceInput, { onRecord: fail, transcribe: fail, onConfirm: fail });
  assert.match(voice, /开始录音/);
  assert.doesNotMatch(voice, /<audio/);
  const memory = view(ui.MemoryChips, {
    items: [
      { id: 'a', text: '简练', scope: 'session' },
      { id: 'b', text: '中文', scope: 'persistent' },
    ],
    onChange: fail,
  });
  assert.match(memory, /本次对话/);
  assert.match(memory, /长期记忆/);
  assert.match(view(ui.QuotaBanner, { used: 12, limit: 10, resetAt: 0, onRefresh: fail }), /额度已用完/);
  assert.match(view(ui.QuotaBanner, { used: NaN, limit: 10 }), /额度未知/);
  const usage = view(ui.ContextUsage, { used: 5, limit: 10, inputTokens: 5, outputTokens: 0 });
  assert.match(usage, /输出 0 tokens/);
  assert.doesNotMatch(usage, /预估费用/);
});
test('语音按钮只有一个触发入口，支持自定义文案，默认面板保持兼容', () => {
  const panel = view(ui.VoiceInput, {});
  assert.match(panel, /data-variant="panel".*开始录音/);
  for (const buttonLabel of [undefined, '  ', 'Tap to speak']) {
    const html = view(ui.VoiceInput, { variant: 'button', buttonLabel });
    assert.match(html, /data-variant="button" data-phase="idle"/);
    assert.equal(html.match(/<button /g)?.length, 1);
    assert.match(html, /type="button" class="limi-voice-button/);
    assert.ok(html.includes(buttonLabel?.trim() || '点击说话'));
    assert.doesNotMatch(html, /开始录音|<audio|<textarea|<time/);
  }
});
test('记忆行默认只有编辑入口，确认删除在展开前不可聚焦或触发', () => {
  for (const compact of [false, true]) {
    const html = view(ui.MemoryChips, {
      items: [{ id: 'a', text: '用中文回答', scope: 'persistent', source: '用户设置' }],
      onChange: noop,
      compact,
    });
    assert.match(html, /limi-memory-row squircle" data-open="false"/);
    assert.match(html, /aria-label="编辑用中文回答 长期记忆 · 用户设置"[^>]*aria-keyshortcuts="ArrowLeft Delete"/);
    assert.match(html, /长期记忆 · 用户设置/);
    assert.match(
      html,
      /limi-memory-delete"[^>]*disabled=""[^>]*aria-hidden="true"[^>]*aria-label="确认删除用中文回答"/,
    );
    assert.doesNotMatch(html, /aria-label="移除|aria-label="确认移除/);
  }
});
test('左滑记忆行保留纵向滚动，删除按钮从右侧移入且不挤占正文宽度', () => {
  const styles = readFileSync('build/ui/package/styles.css', 'utf8');
  const row = styles.match(/\.limi-memory-row\s*\{([^}]+)\}/)?.[1] ?? '';
  const action = styles.match(/\.limi-memory-row > \.limi-memory-delete\s*\{([\s\S]*?)\n  \}/)?.[1] ?? '';
  assert.match(row, /touch-action:\s*pan-y pinch-zoom/);
  assert.match(row, /overflow:\s*clip/);
  assert.match(action, /position:\s*absolute/);
  assert.match(action, /transform:\s*translateX\(100%\)/);
  assert.match(action, /transform var\(--limi-motion-rest\)/);
});
test('选中模型、置顶会话、相对指标和撤销操作保留语义', () => {
  const html = view(ui.Conversations, {
    items: [
      { value: 'a', label: '问题一', group: '今天' },
      { value: 'b', label: '问题二', group: '今天', pinned: true },
    ],
    value: 'b',
    onChange: noop,
  });
  assert.match(html, /置顶.*aria-current="true".*问题二.*今天.*问题一/);
  assert.equal(html.split('问题二').length, 2);
  const model = view(ui.ModelPicker, {
    items: [{ id: 'a', name: 'Pro', badge: '推荐' }],
    value: 'a',
    variant: 'segmented',
    onChange: noop,
  });
  assert.match(model, /推荐/);
  assert.match(model, /aria-pressed="true"/);
  assert.match(
    view(ui.InsightCard, { label: '成功率', value: '99.27%', change: 0.047, note: '上期 99.22%' }),
    /↑ 0.05%/,
  );
  for (const lowerIsBetter of [false, true])
    assert.ok(
      view(ui.InsightCard, {
        value: '77',
        label: '延迟',
        comparison: '上周',
        note: '依据',
        lowerIsBetter,
        change: -4,
      }).includes('data-good="' + lowerIsBetter + '"'),
    );
  assert.match(
    view(ui.SuggestionBanner, { title: '整理', applied: true, onApply: noop, onDismiss: noop, onUndo: noop }),
    /撤销/,
  );
});
test('并行任务只重试失败项，工具耗时、进度附注、结果数量和等待状态可读', () => {
  const items = [
    {
      id: 'group',
      title: '并行',
      status: 'error',
      parallel: [
        { id: 'ok', title: '完成任务', status: 'success', duration: 0.8 },
        { id: 'fail', title: '失败任务', status: 'error' },
      ],
    },
  ];
  const result = view(AgentProgress, { items, compact: true, note: '整理文稿', onRetry: noop });
  assert.match(result, /0\/1 · 整理文稿/);
  assert.match(result, /0\.8 秒/);
  assert.match(result, /重试 失败任务/);
  assert.doesNotMatch(result, /重试 并行/);
  assert.match(
    view(ui.ToolCall, { name: 'tool', status: 'success', duration: 0.2, variant: 'chip' }),
    /0\.2 秒/,
  );
  assert.match(view(ui.Thinking, { variant: 'dots' }), /aria-label="思考中"/);
  const sources = view(WebSearch, {
    results: [
      { id: 'a', title: '第一条', status: 'cited' },
      { id: 'b', title: '第二条', status: 'error' },
    ],
    query: '查询',
    status: 'success',
    visibleCount: 1,
  });
  assert.match(sources, /已引用/);
  assert.match(sources, /显示其余 1 条/);
  assert.doesNotMatch(sources, /第二条/);
});
test('工作流独立下载包含全部入口与本地包，站点三条路由均可直接打开', () => {
  const { version } = JSON.parse(readFileSync('ui/package.json', 'utf8'));
  const prefix = 'limiui-workflow/';
  const archive = unzipSync(readFileSync('build/ui/site/downloads/limiui-workflow-' + version + '.zip'));
  for (const id of ['agent', 'writing', 'analytics']) {
    assert.ok(archive[prefix + id + '.tsx']);
    assert.match(readFileSync('build/ui/site/templates/' + id + '/index.html', 'utf8'), /LimiUI/);
  }
  assert.ok(!archive[prefix + 'limiui-' + version + '.tgz']);
  assert.doesNotMatch(
    Buffer.from(archive[prefix + 'index.html']).toString(),
    /<script[^>]* src=|<link[^>]*stylesheet/,
  );
  assert.ok(!Object.keys(archive).some((name) => /node_modules|\.env|research\.tsx/.test(name)));
});
