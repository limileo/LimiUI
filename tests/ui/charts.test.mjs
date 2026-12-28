import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { build } from 'esbuild';
import { unzipSync } from 'fflate';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import * as ui from '../../build/ui/package/index.js';

const { outputFiles } = await build({
  entryPoints: ['ui/apps/dashboard/data.ts'],
  bundle: true,
  write: false,
  format: 'esm',
});
const model = await import(
  'data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64')
);
const { configs, csv, daily, heatRows, pages, records, summarize } = model;
const {
  version,
  light,
  darkOverrides: dark,
} = JSON.parse(readFileSync('build/ui/package/tokens.json', 'utf8'));
const plot = (type, props) => render(h(ui[type], { label: '样本', ...props }));
const data = [
  { label: '访问', value: 80 },
  { label: '注册', value: 40 },
  { label: '购买', value: 10 },
];
const labels = ['周一', '周二'];
const series = [
  { name: '本期', values: [5, 8] },
  { name: '上期', values: [7, 3] },
];

test('图表使用六种独立的深浅主题色，所有组件可服务端渲染', () => {
  for (const key of ['indigo', 'jade', 'amber', 'rose', 'sky', 'violet']) {
    const token = '--limi-chart-' + key;
    assert.match(light[token], /^#[\da-f]{6}$/i);
    assert.match(dark[token], /^#[\da-f]{6}$/i);
    assert.notEqual(light[token], dark[token]);
  }
  const charts = {
    LineChart: { labels, series },
    AreaChart: { labels, series },
    BarChart: { labels, series, stacked: true },
    DonutChart: { data },
    RankChart: { data },
    FunnelChart: { data },
    RadarChart: { data },
    Heatmap: { columns: labels, rows: [{ label: '请求', values: [5, 7] }] },
    ActivityCalendar: { year: 2026, data: [] },
    Sparkline: { values: [4, 4] },
    ScatterChart: { points: [{ label: 'A', x: 0, y: 0 }], xLabel: '访问', yLabel: '注册' },
  };
  for (const [type, props] of Object.entries(charts)) {
    const html = plot(type, props);
    assert.doesNotMatch(html, /NaN|Infinity|暂无/, type);
    assert.match(html, /样本/, type);
  }
  assert.match(plot('FunnelChart', { data }), /12\.5%/);
  assert.match(plot('DonutChart', { data, innerRadius: 0 }), /<button[^>]*aria-pressed="false"><i[^>]*><\/i><span>访问<\/span> <b>80<\/b> <small>61\.5%<\/small><\/button>/);
  assert.equal(plot('BarChart', charts.BarChart).match(/<rect /g).length, 4);
  assert.match(plot('BarChart', charts.BarChart), /可见合计 12/);
  assert.match(plot('Heatmap', charts.Heatmap), /aria-valuemax="2"/);
  assert.match(plot('LineChart', charts.LineChart), /aria-valuetext="周一，本期 5，上期 7"/);
});

test('折线图与面积图在绘图区外显示日期和格式化读数，单序列也可读', () => {
  for (const type of ['LineChart', 'AreaChart']) {
    for (const rows of [series, series.slice(0, 1)]) {
      const html = plot(type, { labels, series: rows, formatValue: value => value + ' 次' });
      const [key, body] = html.split('class="limi-chart-body"');
      assert.match(key, /limi-chart-key/);
      assert.match(key, /周一/);
      assert.equal((key.match(/<button /g) ?? []).length, rows.length > 1 ? rows.length : 0);
      for (const row of rows) {
        assert.ok(key.includes(row.name));
        assert.ok(key.includes(row.values[0] + ' 次'));
      }
      assert.doesNotMatch(body, /limi-chart-tip|<b[ >]/);
    }
  }
});

test('堆叠柱只裁切整柱顶部，零值不产生圆角，交界和基线保持平直', () => {
  const chart = (stacked, rows) => plot('BarChart', { labels, series: rows, stacked });
  const html = chart(true, series);
  const outline = html.match(/<clipPath id="([^"]+)"><path d="([^"]+)"/);
  assert.ok(outline);
  assert.equal(html.split('clip-path="url(#' + outline[1] + ')"').length - 1, series.length);
  assert.doesNotMatch(html, /<rect [^>]*r[xy]=/);
  const columns = outline[2].split('Z').filter(Boolean);
  assert.equal(columns.length, labels.length);
  for (const d of columns) {
    assert.match(d, /^M[\d.]+ 198V[^Q]+Q[^H]+H[^Q]+Q[^V]+V198$/);
    assert.equal(d.split('Q').length - 1, 2);
  }
  const zeroTop = [...series, { name: '增购', values: [0, 0] }];
  assert.ok(chart(true, zeroTop).includes('d="' + outline[2] + '"'));
  assert.equal(chart(true, [{ name: '单项', values: [0, 6] }]).match(/Q/g)?.length, 2);
  assert.equal(chart(false, series).match(/<path d="M/g)?.length, series.length);
});

test('零值和单点可见，负趋势可读，异常数据不会污染图形或产生非法 SVG 坐标', () => {
  for (const values of [[-5, -1], [0, 0], [5], [-3, 7]]) {
    const props = { labels: labels.slice(0, values.length), series: [{ name: '变化', values }] };
    for (const type of ['BarChart', 'LineChart', 'AreaChart']) {
      assert.doesNotMatch(plot(type, props), /暂无|NaN|Infinity/);
    }
  }
  for (const [name, props] of [
    ['LineChart', { labels, series: [] }],
    ['AreaChart', { labels: ['A'], series }],
    ['BarChart', { labels, series: [{ name: '变化', values: [5, -1] }], stacked: true }],
    ['DonutChart', { data: [{ label: '无', value: 0 }] }],
    ['RankChart', { data: [{ label: '无', value: -1 }] }],
    ['Heatmap', { columns: labels, rows: [{ label: '周一', values: [0, NaN] }] }],
    ['RadarChart', { data: [] }],
    ['ScatterChart', { points: [{ label: 'A', x: Infinity, y: 1 }] }],
    ['Sparkline', { values: [] }],
  ])
    assert.match(plot(name, props), /暂无/, name);
  const fig = () => h(ui.AreaChart, { label: '图', labels, series });
  const html = render(h('div', null, fig(), fig()));
  const ids = [...html.matchAll(/<linearGradient id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, 4);
  for (const id of ids) assert.ok(html.includes('url(#' + id + ')'));
});

test('活动日历按自然日去重汇总，处理闰日、跨年与无效输入', () => {
  const data = [
    { date: '2024-02-29', value: 20 }, { date: '2024-01-01', value: 2 },
    { date: '2024-01-01', value: 3 }, { date: '2024-01-01', value: -7 },
    { date: '2024-01-01', value: NaN }, { date: '2024-02-30', value: 40 },
    { date: '2025-01-01', value: 100 },
  ];
  const graph = mode => plot('ActivityCalendar', { year: 2024, data, mode });
  const levels = mode => [...graph(mode).matchAll(/data-level="(\d)"/g)].map(m => +m[1]);
  assert.match(graph('day'), /aria-valuetext="01\/01，5"/);
  assert.equal(levels('day').length, 366);
  assert.deepEqual(levels('day').filter(Boolean), [1, 4]);
  assert.equal(levels('day')[59], 4);
  assert.deepEqual(levels('cumulative'), [...Array(59).fill(1), ...Array(307).fill(4)]);
  const empty = plot('ActivityCalendar', { year: 2025, data: [] });
  assert.equal(empty.match(/data-level="0"/g).length, 365);
  assert.doesNotMatch(empty, /NaN|Infinity/);
  assert.match(plot('ActivityCalendar', { year: NaN, data }), /暂无/);
});

test('活动日历按周一分栏，年初、年末不足七天时只合计年内日期', () => {
  const data = [
    { date: '2011-12-31', value: 55 }, { date: '2012-01-01', value: 1 },
    { date: '2012-01-02', value: 2 }, { date: '2012-01-08', value: 5 },
    { date: '2012-12-31', value: 3 }, { date: '2013-01-01', value: 55 },
  ];
  const graph = plot('ActivityCalendar', { year: 2012, data, defaultMode: 'week' });
  assert.match(graph, /aria-valuemax="54"/);
  assert.match(graph, /aria-valuetext="01\/01 – 01\/01，1"/);
  const levels = [...graph.matchAll(/data-level="(\d)"/g)].map(m => +m[1]);
  assert.equal(levels.length, 54 * 7);
  assert.deepEqual(levels.slice(0, 7), [0, 0, 0, 0, 0, 0, 1]);
  assert.deepEqual(levels.slice(7, 14), Array(7).fill(4));
  assert.deepEqual(levels.slice(-7), [0, 0, 0, 0, 2, 2, 2]);
});

test('用量加权、增长漏斗和实收金额均可追溯到原始记录', () => {
  assert.deepEqual(
    summarize('usage', [{ values: [1, 30, 10, 0] }, { values: [9, 70, 900, 9] }]),
    [10, 100, 91, 90],
  );
  for (const {
    values: [visits, signup, active, paid],
  } of records('growth')) {
    assert.ok(visits >= signup && signup >= active && active >= paid && paid >= 0);
  }
  for (const {
    group,
    values: [net, bought, renewed, refunds],
  } of records('revenue')) {
    assert.equal(net, (bought + renewed) * [29, 79, 199, 599][group] - refunds);
  }
});

test('切换周期与分类时图表、明细和 CSV 一致，热力图分配保留请求总数', () => {
  for (const { id } of pages) {
    const base = records(id);
    assert.deepEqual(base, records(id));
    for (const size of [7, 14, 30])
      for (const group of [null, 1]) {
        const days = daily(
          id,
          base.filter((row) => group === null || row.group === group),
        );
        assert.equal(days.length, 60);
        const now = days.slice(-size);
        const rows = now.flatMap((day) => day.items);
        assert.equal(rows.length, size * (group === null ? configs[id].names.length : 1));
        assert.equal(now.at(-1).day, '2026-06-30');
        assert.equal(
          summarize(id, rows)[0],
          now.reduce((total, row) => total + row.values[0], 0),
        );
        if (id === 'usage') {
          const cells = heatRows(rows).flatMap((row) => row.values);
          assert.equal(cells.length, 84);
          assert.equal(
            cells.reduce((a, b) => a + b, 0),
            summarize(id, rows)[0],
          );
        }
        for (const items of [rows, now.at(-1).items]) {
          const [header, ...lines] = csv(id, items).split('\r\n');
          assert.ok(header.startsWith('\ufeff日期,' + configs[id].group + ','));
          assert.equal(lines.length, items.length);
          lines.forEach((line, i) => {
            const record = items[i];
            const [day, name, ...numbers] = line.split(',');
            assert.equal(day, record.day);
            assert.equal(name, configs[id].names[record.group]);
            assert.deepEqual(
              numbers.map(Number),
              summarize(id, [record]).map((n) => +n.toFixed(6)),
            );
          });
        }
      }
  }
});

test('公开的看板工程包含完整源码、组件包与无外部脚本的离线预览', () => {
  const zip = unzipSync(readFileSync('build/ui/site/downloads/limiui-dashboard-' + version + '.zip'));
  const read = (name) => Buffer.from(zip['limiui-dashboard/' + name]).toString();
  const html = read('index.html');
  assert.doesNotMatch(html, /<script[^>]*\bsrc=/i);
  for (const file of ['data.ts', 'dashboard.tsx', 'dashboard.css', 'main.tsx', 'README.md', 'package.json'])
    assert.ok(read(file).length);
  for (const { title } of pages) assert.ok(read('data.ts').includes(title));
  assert.ok(!zip['limiui-dashboard/limiui-' + version + '.tgz']);
});
