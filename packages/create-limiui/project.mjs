import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';

const json = obj => JSON.stringify(obj, null, 2) + '\n';
const source = file => readFile(new URL('./templates/' + file, import.meta.url), 'utf8');

export async function createProject({ dir, framework, template, lang, tools }) {
  const t = (zh, en) => lang === 'zh' ? zh : en;
  const vite = framework === 'vite';
  const locale = t('zh-CN', 'en-US');
  const title = {
    blank: 'LimiUI', ai: t('AI 工作台', 'AI workspace'), dashboard: t('数据看板', 'Dashboard'),
  }[template];
  if (!dir.trim() || dir.startsWith('-') || /[\x00-\x1f\x7f]/.test(dir) ||
      !basename(dir) || ['.', '..', 'node_modules'].includes(basename(dir))) {
    throw Error(t('请输入新目录名', 'Enter a new directory name'));
  }
  const name = basename(dir).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 200);
  const files = new Map();
  files.set('package.json', json({
    name: name || 'limiui-app', version: '0.1.0', private: true, type: 'module',
    engines: { node: '>=22.12.0' },
    scripts: {
      dev: vite ? 'vite' : 'next dev', check: 'tsc --noEmit',
      build: vite ? 'npm run check && vite build' : 'next build', start: vite ? 'vite preview' : 'next start',
    },
    dependencies: {
      limiui: '1.0.0', react: '19.2.7', 'react-dom': '19.2.7', ...(!vite && { next: '16.4.5' }),
    },
    devDependencies: {
      '@types/node': '^22', '@types/react': '^19', '@types/react-dom': '^19', typescript: '5.9.3',
      ...(vite && { vite: '7.3.8' }),
    },
  }));
  files.set('tsconfig.json', json({
    compilerOptions: {
      target: 'ES2022', lib: ['dom', 'dom.iterable', 'esnext'], strict: true,
      noEmit: true, skipLibCheck: true, module: 'esnext', moduleResolution: 'bundler', jsx: 'react-jsx',
      isolatedModules: true, esModuleInterop: true, resolveJsonModule: true,
      ...(vite ? { types: ['vite/client'] } : { allowJs: true, incremental: true, plugins: [{ name: 'next' }] }),
    },
    include: ['**/*.ts', '**/*.tsx', ...(!vite ? ['.next/types/**/*.ts', '.next/dev/types/**/*.ts'] : [])],
    exclude: ['node_modules'],
  }));
  files.set('.gitignore', 'node_modules/\ndist/\n.next/\nnext-env.d.ts\n*.tsbuildinfo\n.env*\n*.log\n.DS_Store\n');
  const style = "import 'limiui/styles.css';\n" + (template === 'ai' ? "import 'limiui/blocks.css';\n" : '') +
    "import '" + (vite ? './' : '../') + "styles.css';\n";
  if (vite) {
    files.set('index.html', `<!doctype html>
<html lang="${locale}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/main.tsx"></script>
  </body>
</html>
`);
    files.set('main.tsx', style + `import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')!).render(<App />);
`);
  } else {
    // Keep the assistant files exactly as selected, even after the first dev run.
    files.set('next.config.mjs', "export default { agentRules: false };\n");
    files.set('app/layout.tsx', style + `
export const metadata = { title: '${title}' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="${locale}"><body>{children}</body></html>;
}
`);
    files.set('app/page.tsx', "export { default } from '../App';\n");
  }
  const screen = { blank: 'Welcome', ai: 'Workspace', dashboard: 'Dashboard' }[template];
  files.set('App.tsx', (await source('App.tsx')).replaceAll('__LOCALE__', locale).replaceAll('__SCREEN__', screen));
  files.set(screen + '.tsx', await source(screen + '.tsx'));
  files.set('styles.css', await source('styles.css') + (template === 'ai' ? await source('workspace.css') : ''));
  if (tools.length) {
    const rules = await source('limiui-instructions.md');
    if (tools.includes('codex')) files.set('AGENTS.md', rules);
    if (tools.includes('cursor')) files.set('.cursor/rules/limiui.mdc',
      '---\ndescription: LimiUI project conventions\nalwaysApply: true\n---\n\n' + rules);
    if (tools.includes('claude')) files.set('CLAUDE.md', tools.includes('codex') ? '@AGENTS.md\n' : rules);
  }
  files.set('README.md', '# ' + title + '\n\n' + t('使用 Node.js 22.12 或更高版本。', 'Use Node.js 22.12 or later.') +
    '\n\n    npm install\n    npm run dev\n    npm run check\n    npm run build\n\n' +
    t('从 ' + screen + '.tsx 开始编辑。', 'Start editing ' + screen + '.tsx.') +
    (template === 'ai' ? t(' 这里的回复是本地演示，接入模型时请在服务端保存密钥。',
      ' Replies are simulated locally. Keep model credentials on your server.') : '') +
    '\n\n[LimiUI](https://ui.limi.art/guide/)\n');

  // Reserve the destination in one operation. Never merge into an existing project.
  try {
    await mkdir(dir);
  } catch (error) {
    if (error.code === 'EEXIST') throw Error(t('目录已存在，请换一个名称', 'Destination exists, choose a new directory'));
    throw error;
  }
  for (const [path, content] of files) {
    const file = join(dir, path);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, content, { flag: 'wx' });
  }
}
