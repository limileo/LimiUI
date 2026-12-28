import { execFileSync } from 'node:child_process';
import { cp, mkdir, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { zipSync } from 'fflate';
import { tscPath } from './tsc.mjs';

const require = createRequire(import.meta.url);
const pin = names => Object.fromEntries(names.map(name => [name, require(name + '/package.json').version]));
const out = 'build/ui/';

export async function buildKits(filename, version) {
  const notices = await Promise.all(['react','react-dom','scheduler'].map(async name =>
    name + ' ' + pin([name])[name] + '\n\n' + await readFile('node_modules/' + name + '/LICENSE', 'utf8')));
  const archives = {};
  for (const mode of ['chat', 'research', 'dashboard', 'workflow', 'sites']) {
    const name = mode === 'chat' ? 'limiui-chat-starter' : mode === 'research' ? 'limiui-interviews' : 'limiui-' + mode;
    const workflow=mode==='workflow';
    const standalone = mode === 'dashboard' || workflow || mode === 'sites';
    const dir = out + 'kits/' + mode + '/';
    await rm(dir, { recursive: true, force: true });
    await mkdir(dir + 'node_modules', { recursive: true });
    const sources = mode === 'sites' ? [
      'art.tsx','build-day.tsx','gateway.tsx','notes.tsx','vault.tsx','shared.tsx','sites.tsx',
      'pages.ts','sites.css','main.tsx','build.mjs','README.md',
    ] : workflow ? ['workflow.tsx','workflow.css','pages.ts','agent.tsx','analytics.tsx','writing.tsx','save.ts','dashboard.css','data.ts','main.tsx','mark.tsx','build.mjs','README.md'] : standalone ? ['dashboard.tsx','dashboard.css','data.ts','main.tsx','mark.tsx','build.mjs','README.md'] :
      ['server.mjs','service.test.mjs','engine.ts','stream.ts','workspace.tsx','mark.tsx','app.css','build.mjs','README.md', mode === 'research' ? 'interviews.tsx' : 'chat.tsx'];
    if (standalone) await cp('ui/apps/styles.d.ts', dir + 'styles.d.ts');
    await writeFile(dir + 'language.ts', (await readFile('ui/language.ts', 'utf8')).replaceAll('@/components/ui', 'limiui'));
    for (const file of ['brand.mjs', 'LimiUIlogo.svg']) await cp('ui/apps/' + file, dir + file);
    for (const source of sources) {
      const base = mode === 'sites' ? 'ui/apps/sites/' : !standalone || source==='mark.tsx' ? 'ui/apps/' :
        workflow && !['dashboard.css','data.ts'].includes(source) ? 'ui/apps/workflow/' : 'ui/apps/dashboard/';
      const contents = (await readFile(base + source, 'utf8')).replace("from '../mark'","from './mark'").replaceAll("'../dashboard/","'./");
      await writeFile(dir + source, contents.replaceAll('@/components/ui', 'limiui')
        .replaceAll("'../../language'", "'./language'").replaceAll("'../language'", "'./language'"));
    }
    const json = (file, data) => writeFile(dir + file, JSON.stringify(data, null, 2) + '\n');
    await json('package.json', {
      name, version, private: true, type: 'module', engines: { node: '>=22' },
      scripts: standalone ? { build: 'node build.mjs', check: 'tsc --noEmit' } : { build: 'node build.mjs', start: 'node server.mjs', check: 'tsc --noEmit', test: 'node --test service.test.mjs' },
      dependencies: { limiui: 'file:./' + filename, ...pin(['react', 'react-dom']) },
      devDependencies: pin(['@types/react', '@types/react-dom', 'esbuild', 'typescript']),
    });
    await json('tsconfig.json', {
      compilerOptions: { target: 'ES2022', lib: ['DOM', 'DOM.Iterable', 'ESNext'], module: 'ESNext', moduleResolution: 'Bundler',
        strict: true, jsx: 'react-jsx', noEmit: true, skipLibCheck: false },
      include: ['*.ts','*.tsx'],
    });
    await writeFile(dir + 'mode.txt', mode + '\n');
    await writeFile(dir + 'THIRD_PARTY_NOTICES.txt', notices.join('\n\n'));
    await cp('LICENSE', dir + 'LICENSE');
    await writeFile(dir + filename, await readFile(out + filename));
    // The temporary symlink is used only by the prebuild, never shipped.
    await symlink(resolve(out + 'package'), dir + 'node_modules/limiui', 'dir');
    try {
      execFileSync(process.execPath, ['build.mjs'], { cwd: dir, stdio: 'inherit' });
      execFileSync(process.execPath, [tscPath(), '--noEmit'], { cwd: dir, stdio: 'inherit' });
    } finally { await rm(dir + 'node_modules', { recursive: true, force: true }); }

    const files = {};
    for (const entry of await readdir(dir, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const path = resolve(entry.parentPath, entry.name);
      files[name + '/' + path.slice(resolve(dir).length + 1)] = await readFile(path);
    }
    archives[mode] = name + '-' + version + '.zip';
    await writeFile(out + archives[mode], zipSync(files));
  }
  return archives;
}
