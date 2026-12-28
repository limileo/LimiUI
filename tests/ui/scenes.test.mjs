import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { build } from 'esbuild';
import * as ui from '../../build/ui/package/index.js';
import { groups } from '../../build/ui/types/public.mjs';

const scenes = { DotGlobe: 'globe', ParticleWave: 'wave', OrbitCore: 'orbit', BeamFlow: 'flow' };
const read = file => readFileSync(new URL('../../build/ui/package/' + file, import.meta.url), 'utf8');

test('科技动效支持服务端渲染、装饰背景和可命名的画布', () => {
  for (const [name, kind] of Object.entries(scenes)) {
    const bg = render(h(ui[name]));
    assert.match(bg, /<canvas .*aria-hidden="true"/);
    assert.ok(bg.includes('data-scene="' + kind + '"'));
    assert.doesNotMatch(bg, /role=|data-interactive/);
    const content = render(h(ui[name], { label: '连接', interactive: true, height: 338, color: 'teal', className: 'hero' }));
    assert.match(content, /class="limi-scene hero"/);
    assert.match(content, /data-interactive="true"/);
    assert.match(content, /role="img" aria-label="连接"/);
    assert.match(content, /height:338px;color:teal/);
  }
});

test('四款科技动效分别提供模式、暂停、独立页面和示例代码', () => {
  const group = groups.find(g => g.id === 'scenes');
  assert.deepEqual(group.items.map(item => item.name), Object.keys(scenes));
  for (const item of group.items) {
    const html = render(h(item.Demo));
    assert.ok(html.includes('暂停' + item.title));
    assert.ok(html.includes('aria-pressed="true"'));
    const entry = JSON.parse(read('catalog.json')).demos.find(d => d.id === item.id);
    assert.equal(entry.path, '/components/' + item.id);
    assert.ok(entry.example.includes('paused={paused}'));
  }
});

test('绘制器和地理数据与主入口拆包，加载后无需访问地图服务', async () => {
  const main = read('index.js');
  const chunk = main.match(/import\("\.\/(renderers-\w+\.js)"\)/)?.[1];
  assert.ok(chunk);
  assert.doesNotMatch(main, /landRings|landBands/);
  assert.match(read(chunk), /landRings/);
  assert.doesNotMatch(read(chunk), /fetch\(|XMLHttpRequest/);
  assert.equal(typeof (await import('../../build/ui/package/' + chunk)).createRenderer, 'function');
});

test('首页共用的球面点阵、短航线、跨日期变更线和对跖航线保持有限坐标', async () => {
  const { outputFiles } = await build({
    entryPoints: ['src/components/ui/scenes/geo.ts'], bundle: true, write: false, format: 'esm',
  });
  const { landPoints, unitPoint, buildArc } = await import('data:text/javascript;base64,' +
    Buffer.from(outputFiles[0].contents).toString('base64'));
  const land = landPoints(110);
  assert.ok(land.length > 2500);
  for (let i = 0; i < land.length; i += 3) {
    assert.ok(Math.abs(Math.hypot(land[i], land[i+1], land[i+2]) - 1) < 1e-6);
  }
  for (const [a,b] of [[[31.23,121.47],[35.68,139.69]],[[0,179],[0,-179]],[[0,0],[0,180]],[[90,0],[-90,0]]]) {
    const from = unitPoint(...a), to = unitPoint(...b);
    const arc = buildArc(from, to, .15);
    assert.deepEqual(arc[0], from);
    assert.ok(arc.at(-1).every((n,i) => Math.abs(n-to[i]) < 1e-6));
    assert.ok(arc.flat().every(Number.isFinite));
    assert.ok(Math.abs(Math.hypot(...arc[45]) - 1.15) < 1e-6);
  }
});
