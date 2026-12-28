// Check repository documentation and the default preview routes without a running server.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const read = path => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const { version, homepage, scripts } = JSON.parse(read('package.json'));
const { demos } = JSON.parse(read('build/ui/package/catalog.json'));
const manifest = JSON.parse(read('build/ui/manifest.json'));
assert.equal(manifest.version, version, 'Rebuild before checking the guides');
const origin = 'http://127.0.0.1:3101';
const documents = [
  ...readdirSync('.'),
  ...['docs', 'ui', '.github', 'packages/create-limiui', 'skills'].flatMap(dir => readdirSync(dir, { recursive: true }).map(file => join(dir, file))),
].filter(file => file.endsWith('.md'));
const markdown = new Map(documents.map(file => [file, read(file)]));
const prose = text => text.replace(/^```[^\n]*\n[\s\S]*?^```/gm, '');
// The README also uses HTML links and single-source picture variants for GitHub.
function links(text) {
  const body = prose(text).replace(/`[^`\n]*`/g, '');
  return [
    ...Array.from(body.matchAll(/\]\(([^)\s]+)\)/g), match => match[1]),
    ...Array.from(body.matchAll(/<(?:a|img|source)\b[^>]*?\s(?:href|src|srcset)="([^"]+)"/gi), match => match[1]),
  ];
}
let checked = 0;

for (const [file, text] of markdown) {
  for (const link of links(text)) {
    const label = file + ' → ' + link;
    const url = new URL(link, pathToFileURL(file));
    if (url.origin === origin || url.origin === homepage) {
      const target = join('build/ui/site', decodeURIComponent(url.pathname));
      const asset = url.pathname.startsWith('/downloads/') || /^\/llms(?:-full)?\.txt$/.test(url.pathname) || url.pathname.endsWith('.md');
      assert.ok(existsSync(asset ? target : target + '/index.html'), label);
    } else if (url.origin === 'https://github.com' && url.pathname === '/limileo/LimiUI/issues/new' && url.searchParams.has('template')) {
      const template = url.searchParams.get('template');
      assert.ok(/^[\w-]+\.yml$/.test(template) && existsSync(join('.github/ISSUE_TEMPLATE', template)), label);
    } else if (url.protocol === 'file:') {
      const resolved = fileURLToPath(url);
      assert.ok(resolved.startsWith(process.cwd() + sep) && existsSync(resolved), label);
      if (url.hash) {
        const content = prose(read(resolved));
        const anchors = [...content.matchAll(/^#{1,6} (.+)$/gm)].map(([, title]) =>
          title.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replaceAll(' ', '-'));
        for (const [, name] of content.matchAll(/<a name="([^"]+)"/g)) anchors.push(name);
        assert.ok(anchors.includes(decodeURIComponent(url.hash.slice(1))), label);
      }
    } else {
      // Third-party sites and ports owned by standalone apps aren't part of the docs build.
      continue;
    }
    checked++;
  }
  for (const [archive] of text.matchAll(/limiui-[\w.-]*\d+\.\d+\.\d+\.(?:zip|tgz)/g)) {
    assert.ok(manifest.artifacts.some(item => item.path === archive), file + ' → ' + archive);
  }
}

// Compare runnable commands, examples, heading levels and destinations, allowing translated titles.
function structure(text, path) {
  assert.ok(text, 'Missing guide for ' + path);
  const samples = [...text.matchAll(/^```tsx\n([\s\S]*?)^```/gm)].map(m => m[1]);
  return {
    headings: [...text.matchAll(/^(#+) /gm)].map(m => m[1]),
    links: links(text).map(link => link.replace(/\.(?:en|zh-CN)\.md(?=#|$)/, '.md')
      .replace(/-(?:zh|en)(?=(?:-still)?\.(?:png|webp)$)/, '').replace(/\?lang=(?:en|zh)$/, '')),
    commands: [...text.matchAll(/^```(sh|dotenv)\n([\s\S]*?)^```/gm)].map(m => m[2].replace(/--lang (zh|en)\b/g, '--lang LOCALE')),
    // The two README examples have localized labels. Both compile in verify-ui.
    samples: path === 'README' ? samples.length : samples,
  };
}
const guides = ['getting-started', 'patterns', 'customization', 'coding-assistants', 'model', 'faq', 'upgrade'];
for (const path of ['README', ...guides.map(name => 'docs/' + name)]) {
  const [zhFile, enFile] = path === 'README'
    ? ['README.zh-CN.md', 'README.md']
    : [path + '.md', path + '.en.md'];
  const zh = structure(markdown.get(zhFile), path);
  const en = structure(markdown.get(enFile), path);
  const zhLinks = links(markdown.get(zhFile));
  const enLinks = links(markdown.get(enFile));
  assert.ok(zhLinks.includes(path === 'README' ? enFile : '../README.zh-CN.md'), zhFile + ' → language navigation');
  assert.ok(enLinks.includes(path === 'README' ? zhFile : '../README.md'), enFile + ' → language navigation');
  assert.deepEqual(en, zh, path + ' language editions differ');
  for (const code of zh.commands) {
    for (const [, name] of code.matchAll(/^npm run ([\w:-]+)/gm)) {
      assert.ok(Object.hasOwn(scripts, name), path + ' → ' + name);
    }
  }
}

const count = kind => demos.filter(demo => demo.kind === kind).length;
const templates = readdirSync('build/ui/site/templates', { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => entry.name);
for (const [file, language, nouns] of [
  ['README.md', 'en', ['components', 'importable blocks', 'source examples', 'application templates']],
  ['README.zh-CN.md', 'zh', ['个组件', '个可导入模块', '个源码示例', '套应用模板']],
]) {
  const text = markdown.get(file);
  const destinations = new Set(links(text));
  for (const { id, kind } of demos) {
    const path = kind === 'block' ? id : 'examples/' + id.split('/').pop();
    assert.ok(destinations.has('ui/' + path + '.tsx'), file + ' → missing example ' + id);
  }
  for (const name of templates) {
    const image = 'docs/assets/templates/' + name + '-' + language + '.webp';
    assert.ok(destinations.has(image), file + ' → ' + image);
  }
  [count('component'), count('block'), count('recipe'), templates.length].forEach((n, i) =>
    assert.ok(text.includes(n + ' ' + nouns[i]), file + ' → ' + nouns[i]));
}
const ai = demos.filter(item => item.group === 'ai').length;
assert.ok(markdown.get('ui/README.md').includes('收录 ' + ai + ' 个组件'));
for (const suffix of ['.md', '.en.md']) {
  assert.ok(markdown.get('docs/upgrade' + suffix).split('\n')[0].includes(version));
  assert.ok(markdown.get('ui/README' + suffix).includes('npm install ./limiui-' + version + '.tgz'));
}
console.log(checked, 'local links checked in', documents.length, 'files ·', guides.length + 1, 'language pairs');
