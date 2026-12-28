import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { build } from 'esbuild';
import { brandDefines } from '../../ui/apps/brand.mjs';
import { entries, groups, blockCatalog, destinations, pathFor } from '../../build/ui/types/public.mjs';

const { version } = JSON.parse(readFileSync('ui/package.json','utf8'));
const archive = 'limiui-' + version + '.tgz';
await build({
  stdin: { contents: `
    export { Market } from './ui/market';
    export { sceneSource } from './ui/home-lab';
    export * from './ui/studio-data';
    export { Dashboard } from './ui/apps/dashboard/dashboard';
    export { Workflow } from './ui/apps/workflow/workflow';
    export { ChatStarter } from './ui/apps/chat';
    export { InterviewDesk } from './ui/apps/interviews';
  `, resolveDir: process.cwd() },
  outfile: 'build/ui/types/test-home.mjs',
  external: ['react'], bundle: true, format: 'esm', jsx: 'automatic',
  define: {
    ...brandDefines,
    UI_ARCHIVE: JSON.stringify(archive), UI_DOWNLOAD: '"data:application/gzip;base64,AA=="',
    UI_LICENSE: '"data:text/plain,LICENSE"', UI_NOTICES: '"data:text/plain,NOTICES"',
    UI_AVATAR_PHOTO: '""',
  },
  alias: {
    '@/components/ui/icons':'./build/ui/package/icons.js',
    '@/components/ui/blocks':'./build/ui/package/blocks.js',
    '@/components/ui':'./build/ui/package/index.js',
  },
});
const { Market, sceneSource, initial, latest, example, screens, Dashboard, Workflow, ChatStarter, InterviewDesk } =
  await import('../../build/ui/types/test-home.mjs');
const home = renderToStaticMarkup(createElement(Market,{page:'home', onSearch:()=>{}, theme:'system', onThemeChange:()=>{}}));
const templateIds = destinations.filter(([id]) => id.startsWith('templates/')).map(([id])=>id);

test('首页从 AI 产品开始轮换，标题、读屏名称和组件包保留统一的品牌定位', () => {
  const description = '为现代数字产品打造的极简 React 组件库';
  const title = 'LimiUI — ' + description;
  assert.equal(destinations[0][2], description);
  assert.ok(home.includes('href="#templates"><span>v' + version + '</span> 探索应用模板'));
  assert.ok(home.includes('<h1 aria-label="' + description + '">'));
  assert.match(home, /为<span class="hero-highlight squircle">.*?class="hero-current"><span>AI 产品<\/span>.*?<\/span>打造的/);
  assert.ok(home.includes('极简 <b>React</b> 组件库'));
  const read = file => readFileSync('build/ui/' + file, 'utf8');
  assert.match(read('index.html'), /\.hero-highlight\s*\{[^}]*background-color: var\(--limi-highlight\);[^}]*color: var\(--limi-on-highlight\);/);
  assert.equal(JSON.parse(read('package/package.json')).description, description);
  assert.ok(read('site/index.html').includes('<title>' + title + '</title>'));
  assert.ok(read('site/llms.txt').includes(title));
  assert.ok(read('package/README.md').includes(title));
  const client = read('site/assets/site.js');
  for (const topic of ['效率工具', '数据看板', '高效办公', '创意应用']) assert.ok(client.includes(topic), topic);
});

test('首页使用目录中的统计数据，六个键帽和两行交互预览均指向有效页面', () => {
  for (const stat of [entries.length+' 个组件', blockCatalog.length+' 个组合模块', templateIds.length+' 套应用模板']) {
    assert.ok(home.includes(stat), stat);
  }
  assert.equal(home.match(/class="console-key"/g)?.length, 6);
  const samples = [...home.matchAll(/class="specimen-link" href="#([^"]+)"/g)].map(([,id])=>id);
  assert.equal(home.match(/class="sample-row"/g)?.length, 2);
  assert.equal(samples.length, 15);
  assert.equal(new Set(samples).size, samples.length);
  assert.deepEqual(samples, [...home.matchAll(/data-sample="([^"]+)"/g)].map(([,id])=>id));
  for (const id of samples) assert.ok(entries.some(entry => entry.id === id), id);
  assert.doesNotMatch(home, /sample-toggle|暂停滚动|继续滚动/);
  for (const name of ['sparkline','sender','dot-globe','donut-chart','table','checkbox','slider','activity-calendar']) {
    assert.ok(samples.includes(name), name);
  }
  assert.ok(home.includes('aria-label="查找组件和模板"'));
  const ids = new Set([...home.matchAll(/<a\b[^>]*\bhref="#([^"]+)"/g)].map(([,id])=>id));
  for (const id of ids) {
    const path = pathFor(id,entries);
    const html = readFileSync('build/ui/site'+path+'/index.html','utf8');
    assert.ok(html.includes('data-site'),id);
  }
});

test('离线版页脚保留目录、实时统计和本地安装入口', () => {
  assert.match(home, /<\/main>\s*<footer class="store-foot"/);
  const footer = home.match(/<footer class="store-foot"[^>]*>(.*?)<\/footer>/s)?.[1];
  assert.ok(footer);
  const nav = footer.match(/<nav class="foot-directory"[^>]*>(.*?)<\/nav>/s)?.[1];
  assert.ok(nav);
  assert.equal(nav.match(/class="foot-column"/g)?.length, 6);
  assert.doesNotMatch(nav, /<a\b[^>]*>\s*<\/a>|undefined/);
  for (const id of ['date-picker','sender','blocks/composer','templates/chat','activity-calendar','icons','guide']) {
    assert.ok(nav.includes('href="#' + id + '"'), id);
  }
  const total = id => groups.find(group => group.id === id).items.length;
  for (const [id, count] of [['components', entries.length], ['components/ai', total('ai')],
    ['blocks', blockCatalog.length], ['templates', templateIds.length], ['components/charts', total('charts')]]) {
    assert.match(nav, new RegExp('href="#' + id + '"[^>]*（' + count + '）'), id);
  }
  assert.ok(footer.includes('npm install ./' + archive));
  for (const file of [archive, 'LICENSE.txt', 'THIRD_PARTY_NOTICES.md']) {
    assert.ok(footer.includes('download="' + file + '"'), file);
  }
  for (const name of ['复制安装命令', '浅色', '深色', '跟随系统', '回到顶部']) assert.ok(footer.includes(name), name);
});

test('首页只有键帽起伏，底盘、投影和点击区固定，悬停和按压接管同一层', () => {
  const keys = [...home.matchAll(/<g class="key-(?:primary|secondary)"[^>]*>(.*?)<\/a>/g)];
  assert.equal(keys.length, 6);
  for (const [, key] of keys) {
    const base = key.split('<a ')[0];
    assert.match(base, /^<g class="key-base"[^>]*pointer-events="none">/);
    assert.match(base, /filter="url\(#[^"]*shadow\)"/);
    assert.ok(base.includes('var(--key-seat,'));
    assert.equal(base.match(/<path /g)?.length, 4);
    assert.match(key, /<g fill="transparent".*?<path class="key-focus".*?<g class="key-move" pointer-events="none">/);
    assert.doesNotMatch(key, /art-(?:float|shadow)/);
  }
  const css = readFileSync('build/ui/site/assets/site.css', 'utf8');
  assert.match(css, /\.home-board \.key-move:not\(\[data-motion=reduced\] \*\)\{\s*animation:\s*home-key-lift/);
  assert.match(css, /\.home-board:not\(\[data-floating\]\) \.key-move,[^{]*:hover[^{]*:focus[^{]*\{\s*animation-play-state:\s*paused/);
});

test('首页展示可配置的组件场景与模板入口，离线和站点样式不进入组件包', () => {
  for (const text of ['组件实验室','重新分析','组件配置','查看代码','复制代码','戳一下研究助手','下一组模板','浏览插画库',archive]) {
    assert.ok(home.includes(text),text);
  }
  const lab = home.split('class="store-section home-lab"')[1].split('</section>')[0];
  assert.equal(lab.match(/role="switch"/g)?.length, 5);
  for (const key of ['Thinking','RankChart','Sources','ModelPicker','ReasoningPicker']) {
    assert.ok(lab.includes('data-piece="' + key + '"'));
    assert.ok(lab.includes('href="#' + entries.find(item => item.name === key).id + '"'));
  }
  for (const file of ['site/assets/site.css','index.html']) {
    const source = readFileSync('build/ui/'+file,'utf8');
    assert.ok(source.includes('.console-key') && source.includes('.home-samples') && source.includes('.bench-stage'));
  }
  assert.doesNotMatch(readFileSync('build/ui/package/styles.css','utf8'), /\.console-key|\.bench-stage/);
});

test('工作区模板的折叠键只在对应侧栏内出现', () => {
  for (const [component, pages] of [[Dashboard, ['usage', 'growth', 'revenue']], [Workflow, ['writing', 'agent', 'analytics']],
    [ChatStarter, ['chat']], [InterviewDesk, ['research']]]) {
    for (const page of pages) {
      const html = renderToStaticMarkup(createElement(component, { page, showcase: true }));
      const rail = html.match(/<aside[^>]*class="limi-rail (?:db-rail|lx-side)"[^>]*>.*?<\/aside>/s)?.[0];
      assert.ok(rail?.includes('limi-rail-toggle'), page);
      assert.doesNotMatch(html.replace(rail, ''), /limi-rail-toggle|db-desktop|收起导航|收起侧栏/, page);
      if (page === 'chat' || page === 'research') {
        const panel = html.match(/<aside class="lx-panel".*?<\/aside>/s)?.[0];
        assert.ok(panel?.includes(page === 'chat' ? '关闭文稿' : '关闭原文'), page);
        assert.doesNotMatch(html.replace(panel, ''), /关闭文稿|关闭原文|核对原文/, page);
      }
    }
  }
});

test('首页工作台默认显示项目、开发对话及节点预览，工作台样式与组件包隔离', () => {
  assert.equal(home.match(/class="limi-illustration studio-friend"/g)?.length, 1);
  assert.match(home, /class="limi-illustration studio-friend" data-animated="loop"/);
  assert.match(home, /class="limi-illustration foot-friend" data-animated="true"/);
  const studio = home.split('class="studio-shell')[1].split('class="store-section home-lab"')[0];
  for (const text of ['Limi Studio', 'Atlas Cloud', '搜索对话', '全球节点看板', 'Network.tsx',
    '输入开发任务', '会话权限', '推理强度', '添加文件', '查看生成结果', '全球节点分布', '下载 TSX 文件']) {
    assert.ok(studio.includes(text), text);
  }
  assert.equal(studio.match(/aria-current="true"/g)?.length, 1);
  const projects = studio.match(/<aside[^>]*class="limi-rail studio-side"[^>]*>.*?<\/aside>/s)?.[0];
  assert.ok(projects?.includes('aria-label="收起项目"'));
  assert.match(studio, /<aside[^>]*class="studio-aside"[^>]*>.*?aria-label="关闭预览".*?<\/aside>/s);
  const bar = studio.split('class="studio-bar"')[1].split('</div>')[0];
  assert.doesNotMatch(bar, /收起项目|隐藏结果面板|limi-rail-toggle/);
  assert.equal(studio.match(/data-scene="globe"/g)?.length, 1);
  assert.equal(studio.match(/延迟趋势/g)?.length, 4);
  assert.ok(home.includes('href="#templates"'));
  for (const file of ['index.html','site/assets/site.css']) {
    assert.match(readFileSync('build/ui/' + file, 'utf8'), /\.studio-shell/);
  }
  assert.doesNotMatch(readFileSync('build/ui/package/styles.css','utf8'), /\.studio-shell/);
});

test('工作台四类示例支持连续修改，停止、拒绝和未知请求保留最后一次完成的预览', () => {
  for (const [id, screen] of Object.entries(screens)) {
    const start = example(screen.title).result;
    assert.equal(start.screen, id);
    const edited = example('隐藏' + screen.feature, start).result;
    assert.deepEqual(edited.hidden, [screen.hide]);
    assert.deepEqual(example('显示' + screen.feature, edited).result, start);
  }
  for (const thread of initial) assert.ok(latest(thread).result);
  const thread = initial[0];
  const version = latest(thread);
  const ask = example('随便聊聊', version.result);
  assert.equal(ask.result, undefined);
  assert.equal(latest({ ...thread, turns: [...thread.turns, { ...ask, status: 'done' },
    { ...example('任务清单'), status: 'stopped' }, { ...example('访问趋势'), status: 'declined' }] }), version);
});

test('工作台与实验室导出的源码可在组件包独立运行，且保留开关配置', async () => {
  for (const [scene, omitted, pattern] of [
    ['network', 'Sparkline', /上海延迟趋势/],
    ['assistant', 'RankChart', /class="limi-chart limi-rank/],
    ['analytics', 'AreaChart', /aria-label="访问趋势"/],
    ['tasks', 'Progress', /role="progressbar"/],
  ]) {
    const text = readFileSync('ui/playground/'+scene+'.tsx','utf8');
    for (const hide of [false, true]) {
      const src = sceneSource(text, hide ? [omitted] : []);
      assert.match(src, /import 'limiui\/styles.css'/);
      assert.doesNotMatch(src, /@\/components|data-piece|UI_SOURCES/);
      const path = 'build/ui/types/demo-' + scene + '-' + hide + '.mjs';
      await build({
        stdin: { contents: src, loader: 'tsx', resolveDir: process.cwd() },
        outfile: path, bundle: true, jsx: 'automatic', format: 'esm', external: ['react'],
        alias: { 'limiui/icons': './build/ui/package/icons.js', 'limiui/styles.css': './build/ui/package/styles.css',
          limiui: './build/ui/package/index.js' },
      });
      const Demo = (await import('../../' + path)).default;
      const html = renderToStaticMarkup(createElement(Demo));
      assert.equal(pattern.test(html), !hide, scene);
    }
  }
});
