import { execFileSync } from 'node:child_process';
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tscPath } from './tsc.mjs';
import { build, transform } from 'esbuild';
import { strToU8, zipSync } from 'fflate';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { exportArtwork } from '../ui/export-art.mjs';
import { compile } from 'tailwindcss';
import { checksum } from './checksum.mjs';
import { brandDefines, favicon } from '../ui/apps/brand.mjs';
import { sitePaths } from './site-url.mjs';
import { buildPlayground } from './build-playground.mjs';
import { buildKits } from './kit-ui.mjs';

const source = 'src/components/ui';
const target = 'build/ui/package';
const read = path => readFile(path, 'utf8');
const { base, path: publicPath } = sitePaths(process.env.LIMI_BASE_PATH);
const { displayName, version, name, license, peerDependencies, homepage } = JSON.parse(await read('ui/package.json'));

await rm(target, { recursive: true, force: true });
await rm('build/ui/types', { recursive: true, force: true });
await mkdir(target, { recursive: true });
execFileSync(process.execPath, [tscPath(), '-p', 'ui/tsconfig.types.json'], { stdio: 'inherit' });
await cp('build/ui/types/components/ui', target, { recursive: true });
// 声明中的相对路径带 .js，供使用 NodeNext 模块解析的消费项目读取。
for (const file of await readdir(target, { recursive: true })) {
  if (!file.endsWith('.d.ts')) continue;
  const path = target + '/' + file;
  await writeFile(path, (await read(path)).replace(/from '([.]{1,2}\/[^']+)(?<!\.js)'/g, "from '$1.js'"));
}
await cp('ui/package.json', target + '/package.json');
await cp('ui/css.d.ts', target + '/css.d.ts');
await cp('ui/README.md', target + '/README.md');
await cp('ui/README.en.md', target + '/README.en.md');
await cp('ui/STYLE.md', target + '/STYLE.md');
await cp('ui/MOTION.md', target + '/MOTION.md');
await cp('ui/ILLUSTRATIONS.md', target + '/ILLUSTRATIONS.md');
await cp('LICENSE', target + '/LICENSE');
await cp('THIRD_PARTY_NOTICES.md', target + '/THIRD_PARTY_NOTICES.md');

// 场景绘制器和地理数据保持异步加载，图标入口也可以独立使用。
for (const entry of ['index.ts', 'icons.tsx']) {
  await build({
    entryPoints: [source + '/' + entry],
    outdir: target,
    bundle: true,
    splitting: true,
    format: 'esm',
    jsx: 'automatic',
    external: ['react'],
    target: 'es2020',
  });
}

// 只编译库自身的规则和连续圆角，不带站点重置、业务页面和全量 Tailwind。
const [theme, ...rules] = await Promise.all(
  ['theme', 'fields', 'date-picker', 'components', 'layout', 'controls', 'navigation', 'feedback', 'charts', 'scenes', 'illustration', 'conversation', 'composer-attachments',
    'ai-process', 'ai-answer', 'ai-extras', 'ai-workspace', 'workflow', 'composer-workspace', 'icons', 'motion'].map(name => read(source + '/' + name + '.css'))
);
for (const [name, css] of [['tokens', theme], ['styles', [theme, ...rules].join('\n')]]) {
  const sheet = await compile(css + '\n@tailwind utilities;');
  await writeFile(target + '/' + name + '.css', sheet.build(['squircle']));
}

// 用发布组件输出矢量源稿，离线页面、静态和动效 SVG 均无需外部资源。
const { Illustration } = await import('../' + target + '/index.js');
const illustrations = {};
const artArchive = `limiui-illustrations-${version}.zip`;
const artFiles = {
  'README.md': await readFile('ui/ILLUSTRATIONS.md'),
  LICENSE: await readFile('LICENSE'),
};
const artDir = target + '/illustrations';
await mkdir(artDir, { recursive: true });
const defaults = theme.match(/:root\s*\{([^}]+)\}/)[1];
const motionTokens = Object.fromEntries([...defaults.matchAll(/(--limi-(?:ease|time)-[a-z-]+): ([^;]+);/g)]
  .map(([, key, value]) => [key, value]));
async function standaloneMotion(name) {
  const rules = (await read(source + '/' + name + '.css'))
    .replace(/var\((--limi-(?:ease|time)-[a-z-]+)\)/g, (_, key) => {
      if (!motionTokens[key]) throw new Error('缺少动效变量 ' + key);
      return motionTokens[key];
    });
  return (await transform(rules, { loader: 'css', minify: true })).code;
}
const artCSS = await standaloneMotion('illustration');
const iconCSS = await standaloneMotion('icons');
const artwork = { assistant: { title: '智能助手' }, ...Illustration.scenes };
for (const [name, scene] of Object.entries(artwork)) {
  const svg = renderToStaticMarkup(createElement(Illustration, { name, size: 224, 'aria-label': scene.title }))
    .replace(/var\(--limi-art-[a-z-]+, (#[0-9a-f]+)\)/g, '$1');
  illustrations[name] = svg;
  for (const motion of [false, true]) {
    const filename = name + (motion ? '.motion.svg' : '.svg');
    const content = strToU8(exportArtwork(svg, motion ? artCSS : undefined));
    artFiles[(motion ? 'motion/' : 'static/') + filename] = content;
    await writeFile(artDir + '/' + filename, content);
  }
}
const artZip = zipSync(artFiles);
await writeFile('build/ui/' + artArchive, artZip);

// 业务模块单独导入，共用基础组件和同一份 React。
const blockJS = await transform((await read(source + '/blocks.tsx')).replace("from './index'", "from './index.js'"),
  { loader: 'tsx', jsx: 'automatic', format: 'esm', target: 'es2020' });
await writeFile(target + '/blocks.js', blockJS.code);
await cp(source + '/blocks.css', target + '/blocks.css');
const alias = { '@/components/ui/icons': './' + target + '/icons.js', '@/components/ui/blocks': './' + target + '/blocks.js', '@/components/ui': './' + target + '/index.js' };
const sources = {};
const avatarPhoto = 'data:image/png;base64,' + (await readFile('public/images/users/limi-avatar.png')).toString('base64');
for (const dir of ['examples','blocks','playground']) {
  for (const file of await readdir('ui/' + dir)) {
    if (file.endsWith('.tsx')) sources[(dir === 'examples' ? '' : dir + '/') + file.slice(0,-4)] = await read('ui/' + dir + '/' + file);
  }
}
await build({
  stdin: { contents: `
    export { LimiProvider } from '@/components/ui';
    export { entries, groups, recipes } from './ui/catalog';
    export { blocks, blockCatalog, canonicalRoute, destinations, pathFor, positionPage, routeFor, tasks, tokenSections } from './ui/products';
    export { TokenIndex, Tokens } from './ui/reference';
    export { IconGuide, findIcons, iconGroups, iconSource } from './ui/icon-guide';
    export { durationMs } from './ui/shared';
  `,
    resolveDir: process.cwd(), loader: 'ts' },
  outfile: 'build/ui/types/public.mjs', alias, bundle: true, external: ['react'], format: 'esm', jsx: 'automatic',
  define: { ...brandDefines, UI_ICON_CSS: JSON.stringify(iconCSS), UI_AVATAR_PHOTO: JSON.stringify(avatarPhoto) },
});
const {entries, groups, recipes, blocks, destinations, pathFor, tasks, iconSource} = await import('../build/ui/types/public.mjs');
const demos = [
  ...groups.flatMap(g => g.items.map(item => ({...item, group: g.id, kind: 'component'}))),
  ...blocks.map(item => ({...item, id: 'blocks/' + item.id, kind: 'block'})),
  ...recipes.map(item => ({...item, id: 'recipes/' + item.id, kind: 'recipe'})),
].map(({ Demo, ...item }) => {
  const src = sources[item.id.replace(/^recipes\//, '')];
  if (!src || !Demo) throw Error('Missing source or demo ' + item.id);
  return { ...item, path: pathFor(item.id, entries),
    example: "'use client';\nimport 'limiui/styles.css';\n" + (item.kind === 'block' ? "import 'limiui/blocks.css';\n" : '')
      + src.replaceAll('@/components/ui', 'limiui') };
});
const variables = css => Object.fromEntries([...css.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([,k,v]) => [k,v]));
const typography = {
  'zh-CN': variables(theme.match(/\[lang\|="zh" i\]\s*\{([^}]+)\}/)[1]),
  'en-US': variables(theme.match(/\[lang\|="en" i\]\s*\{([^}]+)\}/)[1]),
};
const tokens = { version, light: { ...variables(defaults), ...typography['zh-CN'] }, typography, darkOverrides: variables(theme.match(/\[data-theme="dark"\]\s*\{([^}]+)\}/)[1]),
  motion: variables(theme.match(/:root, \[data-motion\]\s*\{([^}]+)\}/)[1]),
  semantic: variables(theme.match(/:root, \[data-theme\]\s*\{([^}]+)\}/)[1]) };
await writeFile(target + '/tokens.json', JSON.stringify(tokens, null, 2));
await writeFile(target + '/catalog.json', JSON.stringify({version, package: name, license, peerDependencies, tasks, demos}, null, 2));

const { Icon, fileIconNames } = await import('../' + target + '/icons.js');
const fileIcons = { LICENSE: await readFile('LICENSE') };
await mkdir(target + '/file-icons', { recursive: true });
for (const name of fileIconNames) {
  for (const animated of [false, true]) {
    const file = name + (animated ? '.motion.svg' : '.svg');
    const svg = renderToStaticMarkup(createElement(Icon, { name, animated, size: 24 }));
    fileIcons[file] = strToU8(iconSource(svg, token => tokens.light[token]));
    await writeFile(target + '/file-icons/' + file, fileIcons[file]);
  }
}
const iconArchive = 'limiui-file-icons-' + version + '.zip';
await writeFile('build/ui/' + iconArchive, zipSync(fileIcons));

const [pkg] = JSON.parse(execFileSync('npm', [
  'pack', './' + target, '--pack-destination', 'build/ui', '--ignore-scripts', '--json',
], { encoding: 'utf8' }));
const kits = await buildKits(version);
const site = 'build/ui/site';
await rm(site, { recursive: true, force: true });
await mkdir(site + '/assets/examples/blocks', { recursive: true });
await cp(artDir, site + '/assets/illustrations', { recursive: true });
// Only playground snippets are used directly by the home page. The offline HTML keeps all files inline.
const playgroundSources = {};
for (const [id, example] of Object.entries(sources)) {
  if (id.startsWith('playground/')) playgroundSources[id] = example;
  else await writeFile(site + '/assets/examples/' + id + '.json', JSON.stringify(example));
}
await cp('ui/apps/LimiUIlogo.svg', site + '/assets/LimiUIlogo.svg');
await mkdir(site + '/downloads', { recursive: true });
const files = [pkg.filename, artArchive, kits.chat, kits.research, kits.dashboard, kits.workflow, kits.sites];
await cp('LICENSE', site + '/LICENSE.txt');
await cp('THIRD_PARTY_NOTICES.md', site + '/THIRD_PARTY_NOTICES.md');
for (const file of files) await cp('build/ui/' + file, site + '/downloads/' + file);
await cp(target + '/tokens.json', site + '/tokens.json');
await writeFile(site + '/catalog.json', JSON.stringify({
  version, package: name, license, peerDependencies, tasks,
  demos: demos.map(demo => ({ ...demo, path: publicPath(demo.path) })),
}, null, 2));
for (const file of ['MOTION.md','ILLUSTRATIONS.md','STYLE.md']) await cp('ui/' + file, site + '/' + file);
for (const file of ['README.md', 'README.en.md']) {
  // Package manuals link to the public site. Hosted copies follow their own base path.
  const manual = await read('ui/' + file);
  await writeFile(site + '/' + file, manual.replaceAll('](' + homepage + '/', '](' + publicPath('/')));
}
const routes = [
  ...destinations,
  ...tasks.map(t => ['tasks/' + t.target.split('/')[1], t.title, t.description]),
  ...demos.map(d => [d.id, [d.name, d.title].filter(Boolean).join(' '), d.description]),
  ...groups.map(g => ['components/' + g.id, g.title, g.items.map(d => d.name).join(' · ')]),
  ...Object.entries({ organize:'查找与整理',create:'内容创作',activity:'协作与进度',recovery:'异常与恢复' })
    .map(([key,title]) => ['illustrations/' + key,title,'LimiUI 智能助手场景插画']),
];
if (new Set(routes.map(([id]) => pathFor(id,entries))).size !== routes.length) throw Error('Duplicate site route');
const guide = [
  '# LimiUI ' + version, '', '> ' + displayName + ' — ' + destinations[0][2] + '。', '',
  '- [组件索引与独立示例](/catalog.json)', '- [设计变量](/tokens.json)', '- [使用说明](/README.md)', '- [设计和交互规则](/STYLE.md)',
  '- [MIT 许可](/LICENSE.txt)', '- [第三方声明](/THIRD_PARTY_NOTICES.md)',
  '- [动效](/MOTION.md)', '- [插画](/ILLUSTRATIONS.md)', '- [npm](https://www.npmjs.com/package/' + name + ') · `npm install ' + name + '`',
  '- [新建项目](https://www.npmjs.com/package/create-limiui) · `npx create-limiui@latest`', '',
  ...routes.map(([id,title,desc]) => '- [' + title + '](' + pathFor(id, entries) + ') ' + desc),
];
await writeFile(site + '/llms.txt', guide.join('\n').replaceAll('](/', '](' + publicPath('/')) + '\n');
const css = (await Promise.all([target + '/styles.css', target + '/blocks.css', 'ui/preview.css', 'ui/motion.css',
  'ui/live/playground.css', 'ui/market.css', 'ui/home.css', 'ui/studio.css', 'ui/lab.css', 'ui/apps/app.css', 'ui/apps/dashboard/dashboard.css','ui/apps/workflow/workflow.css','ui/apps/sites/sites.css'].map(read))).join('\n');
async function buildClient(online) {
  const link = async filename => online ? publicPath('/downloads/' + filename) :
    'data:application/' + (filename.endsWith('.tgz') ? 'gzip' : 'zip') + ';base64,' + (await readFile('build/ui/' + filename)).toString('base64');
  const {outputFiles} = await build({
    entryPoints: ['ui/preview.tsx'], bundle: true, alias, jsx: 'automatic', write: false, charset: 'utf8', minify: true, target: 'es2020',
    define: {
      ...brandDefines,
      'process.env.NODE_ENV': '"production"',
      UI_AVATAR_PHOTO: JSON.stringify(avatarPhoto),
      UI_ICON_CSS: JSON.stringify(iconCSS),
      UI_ART_BASE: JSON.stringify(online ? publicPath('/assets/illustrations/') : ''),
      UI_ILLUSTRATIONS: JSON.stringify(online ? {} : illustrations), UI_ART_CSS: JSON.stringify(online ? '' : artCSS),
      UI_ART_ARCHIVE: JSON.stringify(artArchive), UI_ART_DOWNLOAD: JSON.stringify(await link(artArchive)),
      UI_PLAYGROUND: JSON.stringify(online ? playground : null),
      UI_SOURCE_BASE: JSON.stringify(online ? publicPath('/assets/examples/') : ''),
      UI_SOURCES: JSON.stringify(online ? playgroundSources : sources),
      // Only the standalone HTML embeds an installable package and downloadable notices.
      UI_ARCHIVE: JSON.stringify(online ? '' : pkg.filename), UI_DOWNLOAD: JSON.stringify(online ? '' : await link(pkg.filename)),
      UI_SITES_NAME: JSON.stringify(kits.sites), UI_SITES: JSON.stringify(await link(kits.sites)),
      UI_WORKFLOW_NAME: JSON.stringify(kits.workflow), UI_WORKFLOW: JSON.stringify(await link(kits.workflow)),
      UI_DASHBOARD_NAME: JSON.stringify(kits.dashboard), UI_DASHBOARD: JSON.stringify(await link(kits.dashboard)),
      UI_LICENSE: JSON.stringify(online ? '' : 'data:text/plain;charset=utf-8,' + encodeURIComponent(await read('LICENSE'))),
      UI_NOTICES: JSON.stringify(online ? '' : 'data:text/plain;charset=utf-8,' + encodeURIComponent(await read('THIRD_PARTY_NOTICES.md'))),
      UI_INTERVIEWS_NAME: JSON.stringify(kits.research), UI_INTERVIEWS: JSON.stringify(await link(kits.research)),
      UI_STARTER_NAME: JSON.stringify(kits.chat), UI_STARTER: JSON.stringify(await link(kits.chat)),
    },
  });
  return outputFiles[0].text;
}
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const head = (online, title, desc) => '<!doctype html>\n<html lang="zh-CN"' + (online ? ' data-site data-base="' + base + '"' : '') +
  '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
  favicon +
  '<title>' + escape(title) + '</title><meta name="description" content="' + escape(desc) + '">';
const notices = await read('LICENSE') + '\n' + await read('THIRD_PARTY_NOTICES.md');
const homeTitle = displayName + ' — ' + destinations[0][2];
const offline = head(false, homeTitle, destinations[0][2]) + '<!--\n' + notices + '\n--><style>' + css + '</style></head><body><div id="root"></div>\n<script>' +
  (await buildClient(false)).replace(/<\/script/gi, '<\\/script') + '</script></body></html>';
await writeFile('build/ui/index.html', offline);
// The site caches scripts and styles across deployments of the same package version.
async function writeAsset(name, content) {
  const path = '/assets/' + name;
  await writeFile(site + path, content);
  return publicPath(path) + '?v=' + checksum(content).slice(0, 12);
}
const playground = await buildPlayground({ alias, target, writeAsset, avatarPhoto });
const scriptUrl = await writeAsset('site.js', await buildClient(true));
const styleUrl = await writeAsset('site.css', (await transform(css, {loader: 'css', minify: true})).code);
const links = routes.map(([id,title]) => '<a href="' + publicPath(pathFor(id, entries)) + '">' + escape(title) + '</a>').join(' · ');
for (const [id,label,desc] of routes) {
  const folder = site + pathFor(id, entries);
  const title = id === 'home' ? desc : label;
  const doc = demos.find(d => d.id === id);
  const html = head(true, id === 'home' ? homeTitle : title + ' · LimiUI', desc) +
    '<link rel="canonical" href="' + homepage + pathFor(id, entries) + '">' +
    '<link rel="stylesheet" href="' + styleUrl + '">' +
    '<script defer src="' + scriptUrl + '"></script></head><body><div id="root"><noscript><main><h1>' + escape(title) +
    '</h1><p>' + escape(desc) + '</p>' + (doc ? '<pre>' + escape(doc.example) + '</pre>' : '') +
    '<p>交互演示需要 JavaScript。</p><nav>' + links + '</nav></main></noscript></div></body></html>';
  await mkdir(folder, { recursive: true });
  await writeFile(folder + '/index.html', html);
  // 旧书签保留静态入口，站内导航和索引只使用新地址。
  const previous = id === 'icons' ? 'tokens/icons' : id === 'blocks' ? 'recipes' : doc?.kind === 'recipe' ? id : null;
  if (previous) {
    const legacy = site + '/' + previous;
    await mkdir(legacy, { recursive: true });
    await writeFile(legacy + '/index.html', html);
  }
}
const artifacts = await Promise.all([...files, iconArchive, 'index.html'].map(async path => {
  const data = await readFile('build/ui/' + path);
  return { path, version, bytes: data.length, sha256: checksum(data), access: 'public' };
}));
await writeFile(site + '/downloads.json', JSON.stringify(artifacts.filter(a => files.includes(a.path)).map(a =>
  ({...a,path:publicPath('/downloads/' + a.path)})), null, 2));
// 只从公开站文件夹生成静态部署包。站点根目录无需包含模板源码或预览服务器。
const siteFiles = {};
for (const entry of await readdir(site, { recursive: true, withFileTypes:true })) {
  if (!entry.isFile()) continue;
  const path = entry.parentPath + '/' + entry.name;
  const relative = path.slice(site.length + 1).replaceAll('\\', '/');
  if (!/^[a-z0-9_.\/-]+$/i.test(relative) || relative.includes('..')) throw Error('Unexpected public path ' + relative);
  siteFiles[relative] = await readFile(path);
}
const siteArchive = 'limiui-site-' + version + '.zip';
const staticZip = zipSync(siteFiles);
await writeFile('build/ui/' + siteArchive, staticZip);
artifacts.push({path:siteArchive,version,bytes:staticZip.length,sha256:checksum(staticZip),access:'public'});
await writeFile('build/ui/manifest.json', JSON.stringify({version, artifacts}, null, 2) + '\n');
console.log('LimiUI ' + version + ' · ' + routes.length + ' pages, ' + demos.length + ' examples');
console.log('build/ui/index.html, ' + [...files, siteArchive].join(', '));
