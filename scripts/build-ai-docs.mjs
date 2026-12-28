import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { openCatalog } from '../skills/limiui/scripts/catalog.mjs';

const repository = 'https://github.com/limileo/LimiUI';
const sectionNames = {
  base: 'General', navigation: 'Navigation', forms: 'Forms', data: 'Data display',
  feedback: 'Feedback', ai: 'AI chat', charts: 'Charts', scenes: 'Visual effects',
  block: 'Blocks', recipe: 'Source recipes',
};

export async function buildAiDocs({ site, target, homepage, publicPath, demos, routes, pathFor, englishCatalog }) {
  const catalog = openCatalog(target, homepage + publicPath(''));
  // Some static hosts serve .md as a download and omit a charset on .txt.
  // Keep Markdown originals for tools, with UTF-8 plain-text mirrors for browsers.
  const text = (path, value) => writeFile(site + path, '\uFEFF' + value);
  for (const file of ['README', 'README.en', 'STYLE', 'MOTION', 'ILLUSTRATIONS', 'THIRD_PARTY_NOTICES']) {
    await text('/' + file + '.txt', await readFile(site + '/' + file + '.md', 'utf8'));
  }
  const intro = [
    '# LimiUI ' + catalog.version, '',
    '> LimiUI — ' + routes[0][2] + '。A minimal React component library for modern digital products.', '',
    'Use `npm install limiui` in React 18.2–19 projects with ESM and CSS support. Start a new project with `npx create-limiui@latest`.',
    'Read the installed `limiui/catalog.json` first. Check package declarations for exact types. Load `limiui/styles.css` once at the app entry.',
    'Import components from `limiui`, icons from `limiui/icons` and blocks from `limiui/blocks`. For blocks add `limiui/blocks.css` after the base CSS. Copy recipes as source.',
    'Keep interactive Next.js components in a client boundary. Use `LimiProvider` with `zh-CN` or `en-US` and set `lang` accordingly.',
    '', '优先核对项目安装的版本和类型声明。组合模块需额外引入样式，源码示例请复制到项目内。', '',
  ];
  const link = (name, path) => '[' + name + '](' + publicPath(path) + ')';
  const index = [...intro, '## Getting started · 接入', '',
    '- [MCP setup](' + repository + '/blob/main/docs/coding-assistants.en.md)',
    '- [AI 工具接入](' + repository + '/blob/main/docs/coding-assistants.md)',
    '- [Agent Skill](' + repository + '/tree/main/skills/limiui)',
    '- [npm](https://www.npmjs.com/package/limiui)',
    '- [Create a project](https://www.npmjs.com/package/create-limiui)',
    ...Object.entries({
      'README.en.txt': 'Usage', 'README.txt': '使用说明', 'catalog.json': 'Catalog and TSX examples',
      'tokens.json': 'Design tokens', 'STYLE.txt': 'Design guidelines', 'MOTION.txt': 'Motion',
      'ILLUSTRATIONS.txt': 'Illustrations', 'LICENSE.txt': 'MIT license', 'THIRD_PARTY_NOTICES.txt': 'Third-party notices',
    }).map(([file, label]) => '- ' + link(label, '/' + file)),
  ];
  const full = [...intro];
  const byId = new Map(demos.map(d => [d.id, d]));
  await Promise.all(['components', 'blocks'].map(folder => mkdir(site + '/' + folder, { recursive: true })));
  let group;
  for (const d of demos) {
    const info = catalog.component(d.id);
    const next = d.group ?? d.kind;
    if (group !== next) {
      group = next;
      index.push('', '## ' + sectionNames[group], '');
    }
    const title = d.name + ' · ' + d.title;
    index.push('- ' + link(title, d.path + '.txt') + ' · ' + link('Preview', d.path));
    const content = [
      '# ' + title, '', 'LimiUI ' + catalog.version + ' · ' + d.kind, '',
      englishCatalog[d.id]?.[1], d.description, '',
      '[Docs](' + info.docs + ') · [Playground](' + info.playground + ')', '',
      '## Usage', '', info.usage, '', 'CSS · ' + info.styles.join(' → '), '',
    ].filter(line => line !== undefined);
    if (info.props) {
      content.push('## Props', '', ...info.props.map(p => '- `' + p.name + '` (`' + p.type + '`) ' + p.notes), '');
    }
    if (info.declaration) content.push('## TypeScript declaration', '', '```ts', info.declaration, '```', '');
    if (info.related.length) {
      content.push('## Related components', '', ...info.related.map(id => {
        const related = byId.get(id);
        return '- [' + related.name + '](' + homepage + publicPath(related.path) + '.txt)';
      }), '');
    }
    // Four backticks allow source examples to contain Markdown code fences.
    content.push('## TSX example', '', '````tsx', catalog.example(d.id).code.trimEnd(), '````', '');
    const markdown = content.join('\n');
    full.push(markdown);
    await writeFile(site + d.path + '.md', markdown);
    await text(d.path + '.txt', markdown);
  }
  index.push('', '## Optional', '', '- ' + link('All example sources and API notes', '/llms-full.txt'));
  for (const [id, title, description] of routes) {
    if (!byId.has(id)) index.push('- ' + link(title, pathFor(id)) + (description ? ' ' + description : ''));
  }
  await Promise.all([
    text('/llms.txt', index.join('\n') + '\n'),
    text('/llms-full.txt', full.join('\n')),
  ]);
}
