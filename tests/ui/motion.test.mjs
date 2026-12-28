import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { durationMs } from '../../build/ui/types/public.mjs';

const read = path => readFileSync(new URL('../../build/ui/' + path, import.meta.url), 'utf8');
const theme = read('package/tokens.css');
const styles = read('package/styles.css');
const rules = read('package/MOTION.md');
const times = { press: 90, fast: 150, base: 200, move: 280, large: 360, exit: 160, spin: 750, loading: 1500, illustration: 1850, thinking: 2400 };

test('曲线播放和触控图标能读出生产压缩样式与离线样式中的真实毫秒数', () => {
  const site = read('site/assets/site.css');
  for (const [name, ms] of Object.entries(times)) {
    const token = '--limi-time-' + name;
    const raw = site.split(token + ':')[1].split(';')[0];
    assert.equal(durationMs(raw), ms, token);
  }
  assert.equal(durationMs('.28s cubic-bezier(.32, 0, .16, 1)'), 280);
  assert.equal(durationMs(' 150ms cubic-bezier(0.16, 1, 0.3, 1)'), 150);
  assert.equal(durationMs('0s'), 0);
});

test('独立包、设计变量和动效文档使用相同的曲线和时长', () => {
  const curves = [...theme.matchAll(/(--limi-ease-\w+): (cubic-bezier\([^)]+\))/g)];
  assert.deepEqual(curves.map(item => item[1].split('-').pop()).sort(), ['in', 'out', 'spring', 'standard']);
  for (const [, name, curve] of curves) {
    assert.ok(styles.includes(name + ': ' + curve), name);
    assert.ok(rules.includes(name) && rules.includes(curve), name);
  }
  for (const [key, time] of Object.entries(times)) {
    const name = '--limi-time-' + key;
    assert.ok(theme.includes(name + ': ' + time + 'ms'), name);
    assert.ok(rules.split('\n').some(line => line.includes(name) && line.includes(time + ' ms')), name);
    assert.ok(styles.includes('var(' + name + ')'), name);
  }
  assert.ok(read('index.html').includes('缓动曲线'));
});

test('系统和容器两种减少动态模式都关闭移动、按压和循环时长', () => {
  const scopes = [
    theme.match(/\[data-motion="reduced"\]\s*\{([^}]+)\}/)?.[1],
    theme.match(/@media \(prefers-reduced-motion: reduce\)\s*\{\s*:root\s*\{([^}]+)\}/)?.[1],
  ];
  for (const scope of scopes) {
    assert.ok(scope);
    for (const key of Object.keys(times)) assert.ok(scope.includes('--limi-time-' + key + ': 0ms'), key);
    assert.match(scope, /--limi-press-scale: 1;/);
    assert.match(scope, /--limi-lift: 0px;/);
  }
});

test('AI 运行状态采用独立灰阶，文字不扫光，减少动态效果时保留静态星形', () => {
  const { semantic } = JSON.parse(read('package/tokens.json'));
  assert.match(semantic['--limi-ai-running'], /var\(--limi-fg-muted\)/);
  assert.match(styles, /\[data-status="running"\] > \.limi-ai-head > :is\(\.limi-ai-mark, \.limi-ai-title\)\s*\{[^}]*color: var\(--limi-ai-running\)/);
  assert.doesNotMatch(styles, /limi-ai-sheen|limi-ai-orbit/);
  assert.match(styles, /\.limi-ai-spark > g\s*\{\s*display: none/);
  assert.match(styles, /@media \(prefers-reduced-motion: no-preference\)\s*\{\s*\.limi-ai-spark:not\(\[data-motion="reduced"\] \*\)\s*\{[^}]*var\(--limi-time-thinking\)/);
});

test('思考圆点直接移动 SVG 圆心，保持直径和展开时的对比度', () => {
  const gather = styles.match(/@keyframes limi-spark-gather\s*\{((?:[^{}]|\{[^{}]*\})*)\}/)?.[1] ?? '';
  assert.match(gather, /cx: var\(--spark-start, 6\.6px\);/);
  assert.match(gather, /cx: calc\(24px - var\(--spark-start, 6\.6px\)\);/);
  assert.match(gather, /cy: var\(--spark-start, 6\.6px\);/);
  assert.match(gather, /cy: 12px;/);
  assert.match(gather, /fill-opacity: 1;/);
  assert.doesNotMatch(gather, /transform:|scale\(|rotate\(|filter:/);
  assert.doesNotMatch(styles, /limi-spark-turn/);
});

test('思考链路的完成圆、四点与星形共用 12px 的可见范围', () => {
  const chain = styles.match(/\.limi-thought-chain > li:is\(\[data-status="success"\], \[data-status="running"\]\) > \.limi-ai-head > \.limi-ai-mark\s*\{((?:[^{}]|\{[^{}]*\})*)\}/)?.[1];
  assert.ok(chain);
  const pad = Number(chain.match(/padding: (\d+)px/)?.[1]);
  const start = Number(chain.match(/--spark-start: (\d+)px/)?.[1]);
  const radius = Number(chain.match(/> circle\s*\{\s*r: (\d+)px/)?.[1]);
  const unit = (20 - 2 * pad) / 24;
  assert.equal(2 * radius * unit, 12);
  assert.equal((24 - 2 * start + 2 * 3) * unit, 12);
  assert.equal(pad + (start - 3) * unit, 4);
  assert.match(chain, /\.limi-ai-spark > path\s*\{\s*scale: calc\(18 \/ 21\)/);
  assert.match(styles, /\.limi-ai-spark > path\s*\{\s*transform-origin: center/);
});

test('计时数值使用等宽字体，按 000.0 的宽度右对齐，避免 1 和 7 引起读数晃动', () => {
  assert.match(styles, /\.limi-ai-note, \.limi-ai-chevron\s*\{[^}]*font-variant-numeric: tabular-nums/);
  assert.match(styles, /\.limi-ai-timer\s*\{[^}]*white-space: nowrap/);
  const rule = styles.match(/\.limi-ai-time-value\s*\{([^}]*)\}/)?.[1] ?? '';
  assert.match(rule, /font-family: ui-monospace,[^;]*monospace;/);
  assert.match(rule, /font-kerning: none;/);
  assert.match(styles, /\.limi-ai-time-value > span\s*\{[^}]*inline-size: 1ch;/);
  assert.match(styles, /\.limi-ai-time-value > \.limi-ai-time-point\s*\{[^}]*inline-size: 0?\.5ch;/);
  assert.doesNotMatch(styles, /limi-second-roll/);
});

test('交互过渡的七组时长和曲线由组件包、设计变量、规则表和预览共用', () => {
  const { motion, light } = JSON.parse(read('package/tokens.json'));
  const recipes = {
    hover: ['fast', 'in'], rest: ['base', 'in'], press: ['press', 'in'], release: ['move', 'spring'],
    select: ['move', 'standard'], enter: ['base', 'in'], exit: ['exit', 'out'],
  };
  assert.equal(Object.keys(motion).length, Object.keys(recipes).length);
  for (const [name, [duration, curve]] of Object.entries(recipes)) {
    const token = '--limi-motion-' + name;
    const time = '--limi-time-' + duration;
    assert.equal(motion[token], 'var(' + time + ') var(--limi-ease-' + curve + ')');
    assert.equal(light[time], times[duration] + 'ms');
    assert.ok(styles.includes('var(' + token + ')'), token);
    assert.ok(rules.split('\n').some(line => line.includes(token) && line.includes(times[duration] + ' ms')), token);
  }
  assert.match(theme, /:root, \[data-motion\]\s*\{\s*--limi-motion-hover:/);
  assert.ok(read('index.html').includes('交互场景'));
});

test('常用操作分开控制色彩和缩放，悬停不会截断回弹，禁用按钮不参与', () => {
  const start = styles.indexOf('.limi-interactive,');
  assert.ok(start > 0);
  const controls = styles.slice(start, styles.indexOf('scale: var(--limi-press-scale);', start));
  for (const name of ['button', 'segments', 'pagination', 'tabs', 'chat-control', 'ai-action', 'answer-button', 'file-main']) {
    assert.ok(controls.includes('.limi-' + name), name);
  }
  assert.match(controls, /--limi-scale-motion: var\(--limi-motion-release\)/);
  assert.match(controls, /--limi-color-motion: var\(--limi-motion-rest\)/);
  assert.match(controls, /:hover:not\(:disabled, \[aria-disabled="true"\]\)[^{]*\{\s*--limi-color-motion: var\(--limi-motion-hover\);\s*\}/);
  assert.match(controls, /:active:not\(:disabled, \[aria-disabled="true"\]\)[^{]*\{[^}]*--limi-scale-motion: var\(--limi-motion-press\)/);
  assert.match(styles, /\[data-indicator="slide"\]::before\s*\{\s*transition: transform var\(--limi-motion-select\)/);
  assert.match(styles, /\.limi-option-check > path[^{]*\{[^}]*stroke-dashoffset: 1;/);
  assert.match(styles, /\[aria-selected="true"\] > \.limi-option-check > path[^{]*\{[^}]*stroke-dashoffset: 0;/);
});

test('组件、组合模块和文档动画使用语义变量，避免全属性过渡和硬编码时长或曲线', () => {
  const css = read('index.html').match(/<style>([\s\S]*?)<\/style>/)[1];
  const declarations = css.match(/\b(?:transition|animation)(?:-[a-z-]+)?\s*:[^;{}]+;/g);
  assert.ok(declarations?.length);
  for (const rule of declarations) {
    assert.doesNotMatch(rule, /\ball\b|cubic-bezier\(|\b[1-9]\d*(?:\.\d+)?(?:ms|s)\b|(?:^|\s)0?\.\d+(?:ms|s)\b/, rule);
  }
  assert.match(styles, /@starting-style/);
  assert.match(styles, /--limi-indicator-position/);
  assert.match(styles, /grid-template-rows var\(--limi-motion-select\)/);
});

test('推理强度触发器预留双字宽度，粒子和按压反馈限定在推理滑块', () => {
  assert.match(styles, /\.limi-reasoning-picker > button > b \{[^}]*min-inline-size: 2em/);
  assert.match(styles, /\.limi-effort-particles \{[^}]*pointer-events: none/);
  assert.match(styles, /\.limi-effort-slider\[data-dragging\]:not\(\[data-motion=reduced\], \[data-motion=reduced\] \*\) \.limi-slider-thumb/);
  assert.match(styles, /@media \(forced-colors: active\) \{\s*\.limi-effort-particles \{\s*display: none/);
  assert.match(rules, /推理强度[^#]*轨道的底色[^#]*粒子/);
});
