import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { unzipSync } from 'fflate';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { checksum } from '../../scripts/checksum.mjs';
import * as modules from '../../build/ui/package/blocks.js';
import {blocks, blockCatalog, canonicalRoute, entries, recipes, groups, tasks, destinations, pathFor, routeFor} from '../../build/ui/types/public.mjs';
import '../../build/ui/kits/research/service.test.mjs';
import '../../build/ui/kits/chat/service.test.mjs';

const root = resolve('build/ui');
const bytes = path => readFileSync(resolve(root,path));
const read = path => bytes(path).toString();
const {version, artifacts} = JSON.parse(read('manifest.json'));
const site = path => 'site/' + path;
const paths = [...entries.map(e => e.id), ...destinations.map(d => d[0]), ...groups.map(g => 'components/'+g.id),
  ...tasks.map(t => 'tasks/'+t.target.split('/')[1]), ...blockCatalog.map(b => 'blocks/'+b.id)];
test('LimiUI 导航、离线文档和模板共用镂空标志，标签页图标适配深色背景', () => {
  const source = readFileSync('ui/apps/LimiUIlogo.svg', 'utf8');
  const path = source.match(/<path d="([^"]+)"/)[1];
  assert.equal(read(site('assets/LimiUIlogo.svg')), source);
  const apps = ['kits/chat/public/', 'kits/research/public/', 'kits/dashboard/', 'kits/workflow/', 'kits/sites/'];
  for (const dir of ['site/', '', ...apps]) {
    const html = read(dir + 'index.html');
    const href = html.match(/<link rel="icon"[^>]*href="data:image\/svg\+xml,([^"]+)"/);
    assert.ok(href, dir);
    const icon = decodeURIComponent(href[1]);
    assert.ok(icon.includes(path), dir);
    assert.match(icon, /prefers-color-scheme: dark/);
  }
  for (const file of ['site/assets/site.js', 'index.html', 'kits/chat/public/app.js', 'kits/research/public/app.js',
    'kits/dashboard/index.html', 'kits/workflow/index.html']) {
    assert.ok(read(file).includes(path), file);
  }
});

test('站点和离线文档共用主题预览底色，组件包不引入预览样式', () => {
  const canvas = /\.preview-canvas\s*\{[^}]*background-color:\s*var\(--limi-surface-subtle\)/;
  assert.ok(canvas.test(read(site('assets/site.css'))));
  assert.ok(canvas.test(read('index.html').match(/<style>([\s\S]*?)<\/style>/)[1]));
  assert.doesNotMatch(read('package/styles.css'), /\.preview-canvas\b/);
});

test('头像示例在站点与离线文档内嵌同一张照片，并保留三种替代头像', () => {
  const { Demo } = entries.find(entry => entry.id === 'avatar');
  const html = renderToStaticMarkup(createElement(Demo));
  assert.equal(html.match(/class="limi-avatar /g)?.length, 4);
  const photo = html.match(/<img [^>]*src="(data:image\/png;base64,[^"]+)"/)?.[1];
  assert.ok(photo && read(site('assets/site.js')).includes(photo) && read('index.html').includes(photo));
  assert.match(html, /<img .*?>.*>LP<.*>刘<.*<svg/);
});

test('组合模块共用一个目录，保留四个示例的旧地址、源码和组件链接', () => {
  assert.deepEqual(destinations.filter(([id]) => id === 'blocks' || id === 'recipes').map(d => d[1]), ['组合模块']);
  assert.equal(blockCatalog.length, blocks.length + recipes.length);
  assert.equal(new Set(blockCatalog.map(item => item.name)).size, blockCatalog.length);
  assert.deepEqual(recipes.map(r => r.id), ['chat', 'filters', 'fields', 'toggles']);
  const {demos} = JSON.parse(read(site('catalog.json')));
  for (const item of blockCatalog) {
    const route = 'blocks/' + item.id;
    const demo = demos.find(d => d.path === '/' + route);
    assert.ok(demo, route);
    assert.match(item.name, /^[A-Z][A-Za-z0-9]+$/, route);
    assert.equal(item.name, demo.name, route);
    if (demo.kind === 'recipe') assert.ok(demo.example.includes('export default function ' + item.name + '('), route);
    assert.ok(item.related.length && item.related.every(id => entries.some(e => e.id === id)), route);
    const isModule = demo.kind === 'block';
    assert.equal(item.sourceId, isModule ? route : item.id);
    assert.equal(demo.example.includes('limiui/blocks.css'), isModule);
    assert.ok(read(site(route + '/index.html')).includes(item.title));
  }
  for (const suffix of ['', ...recipes.map(r => '/' + r.id)]) {
    const old = 'recipes' + suffix;
    const route = 'blocks' + suffix;
    assert.equal(canonicalRoute(old), route);
    assert.equal(routeFor('/' + old + '/', entries), route);
    assert.equal(pathFor(old, entries), '/' + route);
    assert.ok(read(site(old + '/index.html')).includes('rel="canonical" href="https://ui.limi.art/' + route + '"'));
  }
  assert.doesNotMatch(read(site('llms.txt')), /\]\(\/recipes/);
  assert.equal(tasks.find(t => t.title.includes('流式输出')).target, 'blocks/chat');
});

test('公开模块均从独立入口导出，示例可使用发布组件渲染', () => {
  assert.equal(blocks.length,10);
  for (const { name,Demo,related } of blocks) {
    assert.equal(typeof modules[name], 'function', name);
    assert.ok(related.every(id => entries.some(e => e.id === id)),name);
    assert.ok(renderToStaticMarkup(createElement(Demo)).length > 0);
  }
  assert.equal(typeof modules.useFileQueue,'function');
  assert.match(read('package/blocks.js'),/from ".\/index.js"/);
  assert.doesNotMatch(read('package/blocks.d.ts'),/@\//);
});
test('调用趋势仅拉伸折线和填充，圆点独立定位在末项或单点上', () => {
  for (const [values, expected] of [[[2,1], '99%'], [[1], '50%']]) {
    const points = values.map((value, i) => ({ label: String(i), value }));
    const html = renderToStaticMarkup(createElement(modules.TrendChart, {title:'趋势', points}));
    assert.match(html, /<svg role="img"[^>]*><svg [^>]*preserveAspectRatio="none"/);
    assert.ok(html.includes('</svg><circle cx="' + expected + '" cy="'));
    assert.match(html, /<circle [^>]*cy="[0-9.]+%" r="4"[^>]*><\/circle><\/svg>/);
  }
});
test('等待项与上传中互斥，成功项保留，失败项提供重试', () => {
  const items = ['ready','waiting','uploading','error'].map((state,i) =>
    ({id: String(i), name: i + '.txt', size: 512, progress: 40, state}));
  const html = renderToStaticMarkup(createElement(modules.FileQueue, {items,onRetry:()=>{}}));
  assert.equal((html.match(/role="progressbar"/g) || []).length, 1);
  assert.equal((html.match(/等待处理/g) || []).length, 1);
  assert.equal((html.match(/上传中/g) || []).length, 1);
  assert.match(html,/重新上传 3.txt/);
  assert.match(html,/0.txt/);
});
test('103 份示例有独立地址，任务引用和深色语义变量存在', () => {
  const {demos} = JSON.parse(read(site('catalog.json')));
  assert.equal(demos.length,103);
  assert.equal(new Set(demos.map(d => d.path)).size,demos.length);
  for (const demo of demos) {
    assert.doesNotMatch(demo.example,/@\/components/);
    assert.match(demo.example,/limiui\/styles\.css/);
    if (demo.kind === 'block') assert.match(demo.example,/limiui\/blocks\.css/);
    assert.ok(read(site(demo.path+'/index.html')).includes(demo.title));
  }
  assert.equal(paths.length, new Set(paths.map(id => pathFor(id,entries))).size);
  for (const id of paths) {
    const path = pathFor(id,entries);
    assert.equal(routeFor(path, entries), id);
    if (id !== 'home') assert.equal(routeFor(path+'/',entries),id);
    assert.ok(read(site(path+'/index.html')).includes('data-site'));
    assert.ok(read(site('llms.txt')).includes(']('+path+')'),path);
  }
  for (const task of tasks) assert.ok([task.target,...task.related].every(id => paths.includes(id)));
  const tokens = JSON.parse(read(site('tokens.json')));
  assert.equal(tokens.light['--limi-radius-table'],'12px');
  assert.equal(tokens.semantic['--limi-focus'],'var(--limi-highlight)');
  assert.ok(tokens.darkOverrides['--limi-highlight']);
});
test('站点只分发七份公开下载，五个源码工程隔离且可离线运行', () => {
  const downloads = JSON.parse(read(site('downloads.json')));
  assert.equal(downloads.length,7);
  assert.ok(artifacts.some(item => item.path === 'limiui-file-icons-' + version + '.zip'));
  assert.deepEqual(readdirSync(resolve(root,site('downloads'))).sort(), downloads.map(d=>d.path.split('/').at(-1)).sort());
  assert.equal(readdirSync('build/ui/site',{recursive:true}).some(name=>/private|research-.*zip|\.tsx$|\.env|\.mjs$/.test(name)),false);
  const deployment = unzipSync(bytes('limiui-site-' + version + '.zip'));
  assert.ok(deployment['index.html'] && deployment['templates/research/index.html'] && deployment['assets/site.js']);
  assert.ok(!Object.keys(deployment).some(file => /private|\.tsx$|\.mjs$|\.env|research-.*zip/.test(file)));
  for (const file of downloads) {
    assert.equal(file.access,'public');
    assert.equal(checksum(bytes(site(file.path))),file.sha256);
  }
  for (const f of artifacts) {
    assert.equal(checksum(bytes(f.path)),f.sha256);
    if (!/starter|interviews/.test(f.path)) continue;
    const entries = Object.keys(unzipSync(bytes(f.path))).map(name=>name.split('/').slice(1).join('/'));
    assert.ok(['public/app.js','public/app.css','public/index.html','service.test.mjs','README.md','engine.mjs','server.mjs',
      'workspace.tsx','mark.tsx','app.css','stream.ts','engine.ts','build.mjs',
      'THIRD_PARTY_NOTICES.txt','package.json'].every(path=>entries.includes(path)));
    assert.ok(!entries.some(path => path.endsWith('.tgz')));
    assert.ok(!entries.includes('research.tsx'));
    assert.equal(entries.includes('interviews.tsx'),f.path.includes('interviews'));
    assert.equal(entries.includes('chat.tsx'),f.path.includes('starter'));
    assert.equal(entries.some(name=>/node_modules|\.env|\.map$|private\//.test(name)),false);
  }
  for(const path of ['site/assets/site.js','index.html']) assert.doesNotMatch(read(path),/limiui-research-.*?\.zip|LIMI_CHAT_KEY/);
});
test('发布文件仅含公开产物，组件包和静态站保留协议及数据来源', () => {
  assert.ok(artifacts.every(file => file.access === 'public' && !file.path.includes('/')));
  const manifest = JSON.parse(read('package/package.json'));
  assert.equal(manifest.name, 'limiui');
  assert.equal(manifest.license, 'MIT');
  assert.deepEqual(Object.keys(manifest.peerDependencies), ['react']);
  for (const name of ['LICENSE','THIRD_PARTY_NOTICES.md']) {
    const text = readFileSync(name, 'utf8');
    assert.equal(read('package/'+name), text);
    assert.equal(read('site/'+(name === 'LICENSE' ? 'LICENSE.txt' : name)), text);
    assert.ok(read('index.html').includes(text));
  }
  for (const dir of ['site','package','kits']) {
    for (const file of readdirSync(resolve(root,dir),{recursive:true,withFileTypes:true})) {
      assert.ok(!file.isSymbolicLink() && !file.name.startsWith('.') && file.name !== 'node_modules', file.name);
    }
  }
});
