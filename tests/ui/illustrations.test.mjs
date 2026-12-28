import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { unzipSync } from 'fflate';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { Empty, Illustration } from '../../build/ui/package/index.js';

const read = path => readFileSync(new URL('../../build/ui/' + path, import.meta.url));
const names = Object.keys(Illustration.scenes);
const artwork = ['assistant', ...names];
const pkg = JSON.parse(read('package/package.json'));
const styles = read('package/styles.css').toString();

function checkGradients(svg) {
  const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every(id => /^limi-[\w-]+$/.test(id)));
  const fills = [...svg.matchAll(/url\(([^)]+)\)/g)].map(match => match[1]);
  assert.ok(fills.length >= 4);
  for (const fill of fills) assert.ok(ids.includes(fill.slice(1)) && fill.startsWith('#'), fill);
  return ids;
}

test('无道具的悬浮助手与场景共享机身。同页多个实例的渐变均指向各自的 SVG', () => {
  const base = render(h(Illustration));
  assert.equal(base, render(h(Illustration, { name: 'assistant' })));
  assert.match(base, /data-scene="assistant".*data-part="tilt".*data-part="look".*data-part="blink"/);
  assert.doesNotMatch(base, /data-part="scan"/);
  const group = render(h('div', null, h(Illustration), h(Empty, { scene: 'search' }), h(Illustration, { name: 'search' })));
  const svgs = group.match(/<svg .*?<\/svg>/g);
  assert.equal(svgs.length, 3);
  const ids = svgs.flatMap(checkGradients);
  assert.equal(new Set(ids).size, ids.length);
});

test('插画使用统一比例，作为装饰默认隐藏，独立传达信息时提供图像名称', () => {
  const art = render(h(Illustration, { name: 'folder', animated: false, size: 140, className: 'cover' }));
  assert.match(art, /class="limi-illustration cover"/);
  assert.match(art, /aria-hidden="true"/);
  assert.match(art, /data-animated="false"/);
  assert.match(art, /viewBox="0 0 224 160" width="140" height="100"/);
  const labelled = render(h(Illustration, { name: 'chat', 'aria-label': '开始对话' }));
  assert.match(labelled, /role="img"/);
  assert.match(labelled, /aria-label="开始对话"/);
  assert.doesNotMatch(labelled, /aria-hidden/);
  assert.match(render(h(Illustration, { name: 'team', 'aria-labelledby': 'caption' })), /role="img"/);
});

test('每个场景都包含独立的主体动作、预设文案和不依赖页面资源的矢量路径', () => {
  assert.equal(names.length, 20);
  const actors = new Set();
  const guide = read('package/ILLUSTRATIONS.md').toString();
  for (const [name, { title, description }] of Object.entries(Illustration.scenes)) {
    const html = render(h(Empty, { scene: name }));
    assert.ok(html.includes(title) && html.includes(description), name);
    assert.ok(guide.includes('`' + name + '`'), name);
    assert.ok(html.includes('data-scene="' + name + '"'), name);
    assert.match(html, /data-animated="true"/);
    assert.doesNotMatch(html, /<image|<script|\bhref=/);
    checkGradients(html);
    assert.match(html, /-ceramic\)".*-screen\)".*-glint\)"/, name);
    const parts = [...html.matchAll(/data-part="([a-z]+)"/g)].map(match => match[1]);
    const main = parts.filter(part => !['blink', 'look', 'tilt', 'hover', 'signal'].includes(part));
    assert.ok(main.length, name);
    assert.ok(!actors.has(main[0]), name);
    actors.add(main[0]);
    for (const part of parts) {
      assert.ok(styles.includes('--limi-gesture: limi-art-' + part + ';'), part);
      assert.ok(styles.includes('@keyframes limi-art-' + part + ' {'), part);
    }
  }
  assert.match(styles, /@media \(prefers-reduced-motion: no-preference\)\s*\{\s*\.limi-illustration\[data-animated="true"\]:not\(\[data-motion="reduced"\]/);
  assert.match(styles, /\[data-theme="dark"\] \.limi-illustration/);
});

test('空状态适配三种尺寸，自定义内容与原有 icon、title 和操作插槽兼容', () => {
  for (const [size, width] of [['sm', 98], ['md', 168], ['lg', 224]]) {
    const html = render(h(Empty, { size, scene: 'offline', title: '已离线', description: null, animated: false }));
    assert.ok(html.includes('width="' + width + '"'));
    assert.match(html, /data-animated="false".*已离线/);
    assert.ok(!html.includes(Illustration.scenes.offline.description));
  }
  const old = render(h(Empty, { title: '没有订单', role: 'status' }));
  assert.match(old, /role="status".*data-scene="inbox".*没有订单/);
  assert.doesNotMatch(old, /limi-empty-description/);
  const custom = render(h(Empty, { icon: h('i', null, '替换'), title: '没有订单' }, h('button', null, '重试')));
  assert.match(custom, /替换.*没有订单.*重试/);
  assert.doesNotMatch(custom, /<svg/);
  assert.doesNotMatch(render(h(Empty, { scene: 'filter', icon: null })), /limi-empty-icon|<svg/);
});

test('整套 ZIP、npm 包和离线预览均包含两种 SVG，独立动效尊重系统偏好', () => {
  const archive = 'limiui-illustrations-' + pkg.version + '.zip';
  const files = unzipSync(read(archive));
  const html = read('index.html').toString();
  assert.equal(Object.keys(files).filter(path => path.endsWith('.svg')).length, artwork.length * 2);
  assert.ok(files['README.md'] && files.LICENSE);
  assert.ok(html.includes(archive) && html.includes('data:application/zip;base64,'));
  assert.equal(pkg.exports['./illustrations/*.svg'], './illustrations/*.svg');
  for (const name of artwork) {
    for (const motion of [false, true]) {
      const file = name + (motion ? '.motion.svg' : '.svg');
      const svg = read('package/illustrations/' + file);
      assert.ok(svg.equals(files[(motion ? 'motion/' : 'static/') + file]), file);
      const text = svg.toString();
      assert.match(text, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
      checkGradients(text);
      assert.doesNotMatch(text, /<script|<image|\bhref=|var\(--limi-(?:time|ease|art-(?!delay))/);
      if (motion) {
        assert.match(text, /<style>.*prefers-reduced-motion:\s*no-preference/);
        assert.doesNotMatch(text, /infinite|undefined/);
      } else {
        assert.doesNotMatch(text, /<style|class=|var\(|data-part/);
      }
    }
  }
});
