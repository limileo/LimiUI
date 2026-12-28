import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { strFromU8, unzipSync } from 'fflate';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { destinations } from '../../build/ui/types/public.mjs';

const {version} = JSON.parse(readFileSync('ui/package.json','utf8'));
await build({
  stdin: {contents: `
    export { sites, isSite } from './ui/apps/sites/pages';
    export { Sites } from './ui/apps/sites/sites';
    export { calendar } from './ui/apps/sites/build-day';
  `, resolveDir: process.cwd()},
  outfile: 'build/ui/types/test-sites.mjs', external: ['react'], bundle: true, format: 'esm', jsx: 'automatic',
  alias: {'@/components/ui/icons':'./build/ui/package/icons.js','@/components/ui':'./build/ui/package/index.js'},
});
const { sites, isSite, Sites, calendar } = await import('../../build/ui/types/test-sites.mjs');

test('产品主页和着陆页各有两套，路由、完整页面和缩略预览使用同一份数据', () => {
  assert.equal(sites.filter(s=>s.type==='product').length,2);
  assert.equal(sites.filter(s=>s.type==='landing').length,2);
  assert.equal(isSite('chat'),false);
  for (const site of sites) {
    assert.ok(isSite(site.id));
    assert.ok(destinations.some(d=>d[0]==='templates/'+site.id && d[1]===site.title));
    const html = readFileSync('build/ui/site/templates/'+site.id+'/index.html','utf8');
    assert.ok(html.includes(site.description));
    const full = renderToStaticMarkup(createElement(Sites,{page:site.id}));
    const preview = renderToStaticMarkup(createElement(Sites,{page:site.id,showcase:true}));
    for (const text of [full,preview]) {
      assert.ok(text.includes(site.brand));
      assert.equal(text.match(/<h1[ >]/g)?.length,1);
      assert.doesNotMatch(text, /href="https?:|src="https?:/);
    }
    assert.ok(full.includes('<footer') && full.includes('常见问题'));
    assert.doesNotMatch(preview, /<footer|<dialog/);
  }
});

test('活动日历按时间排序，去重、过滤无效选择并把北京时间转换为 UTC', () => {
  const output = calendar(['16:20','14:00','14:00','14:50']);
  assert.equal(output.match(/BEGIN:VEVENT/g)?.length,2);
  assert.deepEqual(output.match(/DT(?:START|END):\d{8}T\d{6}Z/g), [
    'DTSTART:20270417T060000Z', 'DTEND:20270417T063000Z',
    'DTSTART:20270417T082000Z', 'DTEND:20270417T090000Z',
  ]);
  assert.match(output,/END:VCALENDAR\r\n$/);
  assert.ok(output.split('\r\n').every(line => Buffer.byteLength(line) <= 75));
});

test('网页下载包带 React 源码、本地组件依赖与可直接打开的单文件预览', () => {
  const archive = 'limiui-sites-'+version+'.zip';
  const files = unzipSync(readFileSync('build/ui/site/downloads/'+archive));
  const read = file=>strFromU8(files['limiui-sites/'+file]);
  for(const file of ['main.tsx','gateway.tsx','notes.tsx','vault.tsx','build-day.tsx','sites.tsx','shared.tsx','pages.ts','sites.css','art.tsx','README.md','build.mjs']){
    assert.doesNotMatch(read(file), /@\/components/);
  }
  assert.ok(!files['limiui-sites/limiui-'+version+'.tgz']);
  assert.ok(Object.keys(files).every(path=>!/node_modules|\.env|\.DS_Store/.test(path)));
  const offline = read('index.html');
  for(const item of sites) assert.ok(offline.includes(item.brand));
  assert.doesNotMatch(offline, /<script src=|<link rel="stylesheet"/);
  assert.ok(readFileSync('build/ui/index.html','utf8').includes(archive));
});
