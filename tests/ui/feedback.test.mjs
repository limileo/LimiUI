import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { Alert, Avatar, Empty, Progress, Skeleton, Spinner, Toast, Tooltip } from '../../build/ui/package/index.js';

test('头像保留完整名称，无图片时显示首字或自定义占位', () => {
  const avatar = render(h(Avatar, { name: 'Lena Park' }));
  assert.match(avatar, /role="img"/);
  assert.match(avatar, /aria-label="Lena Park"/);
  assert.match(avatar, />LP<\/span>/);
  assert.match(render(h(Avatar, { name: '刘晓' })), />刘<\/span>/);
  assert.match(render(h(Avatar, { name: '刘晓', fallback: '访客' })), />访客<\/span>/);
  assert.match(render(h(Avatar, { name: '刘晓', src: '/profile.png' })), /<img [^>]*alt=""/);
});

test('进度条限制越界值，辅助技术读数与视觉比例一致', () => {
  for (const [value, max, current, limit, percent] of [
    [3, 8, 3, 8, '37.5%'],
    [-1, 8, 0, 8, '0%'],
    [9, 8, 8, 8, '100%'],
    [25, 0, 25, 100, '25%'],
    [NaN, Infinity, 0, 100, '0%'],
  ]) {
    const html = render(h(Progress, { value, max, label: '文件上传' }));
    assert.match(html, /role="progressbar"/);
    assert.match(html, /aria-label="文件上传"/);
    assert.ok(html.includes(`aria-valuemax="${limit}"`));
    assert.ok(html.includes(`aria-valuenow="${current}"`));
    assert.ok(html.includes(`--limi-progress:${percent}`));
    assert.doesNotMatch(html, /style="width:/);
    assert.doesNotMatch(html, /NaN|Infinity/);
  }
  const hidden = render(h(Progress, { label: '进度', value: 42, showValue: false }));
  assert.doesNotMatch(hidden, />42%</);
  assert.match(hidden, /aria-valuenow="42"/);
});

test('骨架不重复朗读，加载指示提供可自定义的状态说明', () => {
  const skeleton = render(h(Skeleton, { circle: true, width: 40 }));
  assert.match(skeleton, /aria-hidden="true"/);
  assert.match(skeleton, /width:40px/);
  const spinner = render(h(Spinner, { label: '读取中' }));
  assert.match(spinner, /role="status"/);
  assert.match(spinner, /aria-label="读取中"/);
});

test('独立加载示例使用运行灰阶，通用加载环保留文字颜色继承', () => {
  const { demos } = JSON.parse(readFileSync(new URL('../../build/ui/site/catalog.json', import.meta.url), 'utf8'));
  const { example } = demos.find(demo => demo.id === 'spinner');
  assert.match(example, /var\(--limi-ai-running\)/);
  assert.doesNotMatch(example, /--limi-link/);
  assert.doesNotMatch(render(h(Spinner)), /color:/);
});

test('空状态可替换图标，并展示用户下一步能执行的操作', () => {
  const html = render(h(Empty, { title: '暂无数据', icon: null }, h('button', null, '清除筛选')));
  assert.doesNotMatch(html, /<svg/);
  assert.match(html, /暂无数据/);
  assert.match(html, /<button>清除筛选<\/button>/);
});

test('提示按紧急程度朗读，仅在可关闭时提供关闭按钮', () => {
  const info = render(h(Alert, null, '正在同步'));
  assert.match(info, /role="status"/);
  assert.doesNotMatch(info, /<button/);
  const danger = render(h(Alert, { tone: 'danger', onClose() {}, closeLabel: '忽略' }, '同步失败'));
  assert.match(danger, /role="alert"/);
  assert.match(danger, /type="button"/);
  assert.match(danger, /aria-label="忽略"/);
});

test('卡片和行内提示的标题、正文与重试按钮跟随状态色，语义不依赖颜色', () => {
  const css = readFileSync(new URL('../../build/ui/package/styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.limi-alert > \.limi-message-content\s*\{[^}]*color-mix\(in srgb,\s*var\(--limi-message-color\)[^}]*var\(--limi-fg-muted\)/);
  assert.match(css, /\.limi-alert-title,\s*\.limi-alert \.limi-alert-retry\s*\{[^}]*color-mix\(in srgb,\s*var\(--limi-message-color\)[^}]*var\(--limi-fg\)/);
  for (const tone of ['info', 'success', 'warning', 'danger']) {
    for (const variant of ['card', 'inline']) {
      const html = render(h(Alert, { tone, variant, title: '状态', onRetry() {} }, '说明'));
      assert.ok(html.includes(`data-tone="${tone}"`));
      assert.ok(html.includes(`role="${tone === 'danger' ? 'alert' : 'status'}"`));
      assert.match(html, /limi-message-content.*limi-alert-title.*状态.*说明.*limi-alert-retry.*重试/);
    }
  }
});

test('重试提示单独排列正文与操作，有标题时首行仍为标题', () => {
  const css = readFileSync(new URL('../../build/ui/package/styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.limi-alert-row:first-child\)\s*\{[^}]*--limi-message-first-line: var\(--limi-height-sm\)/);
  assert.match(css, /\.limi-alert-row\s*\{[^}]*flex-wrap: wrap/);
  assert.match(css, /\.limi-alert\[data-variant="inline"\] > \.limi-message-close\s*\{[^}]*margin-inline-end: 0/);
  for (const variant of ['inline', 'card']) {
    const alert = props => render(h(Alert, { variant, tone: 'danger', ...props }, '连接中断，已保留片段。'));
    assert.doesNotMatch(alert({}), /limi-alert-row|limi-alert-retry/);
    assert.match(alert({ onRetry() {} }), /limi-message-content"><div class="limi-alert-row"><div class="limi-alert-text">连接中断，已保留片段。<\/div><button.*重试/);
    assert.match(alert({ onRetry() {}, retrying: true, title: '同步失败', onClose() {} }),
      /limi-alert-title">同步失败<\/div><div class="limi-alert-row".*disabled="".*重试中.*limi-message-close/);
  }
});

test('轻提示关闭后保留播报区域，不再包含消息和可聚焦按钮', () => {
  const toast = open => render(h(Toast, { open, onClose() {} }, '设置已保存'));
  assert.match(toast(true), /设置已保存/);
  assert.match(toast(true), /data-open="true"/);
  const closed = toast(false);
  assert.match(closed, /role="status"/);
  assert.doesNotMatch(closed, /设置已保存|<button/);
});

test('文字提示追加说明关系，不覆盖触发元素原有描述', () => {
  const html = render(h(Tooltip, { content: '取消固定' }, h('button', { 'aria-describedby': 'hint' }, '置顶')));
  assert.match(html, /role="tooltip"/);
  const id = html.match(/id="([^"]+)"/)[1];
  assert.ok(html.includes(`aria-describedby="hint ${id}"`));
  assert.match(html, /data-visible="false"/);
});
