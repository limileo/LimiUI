// Simulate a consumer outside the LimiUI repository. Only release artifacts are copied.
import { execFileSync } from 'node:child_process';
import { copyFile, mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { unzipSync } from 'fflate';
import { build } from 'esbuild';
import { tscPath } from './tsc.mjs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const work = await mkdtemp(join(tmpdir(), 'limiui-verify-'));
const {version} = JSON.parse(await readFile('ui/package.json','utf8'));
const install = ['install','--ignore-scripts','--no-fund','--no-audit','--no-package-lock'];
function run(cwd, command, args) {
  execFileSync(command,args,{cwd,stdio:'inherit',env:{...process.env, NODE_PATH:''}});
}
async function verifyExamples(cwd) {
  const { demos } = JSON.parse(await readFile(join(cwd,'node_modules/limiui/catalog.json'),'utf8'));
  const folder = join(cwd,'examples');
  await mkdir(folder);
  const files = [];
  for (const [i,demo] of demos.entries()) {
    const path = join(folder, i+'.tsx');
    await writeFile(path, demo.example);
    files.push(path);
  }
  // Compile the Markdown users copy against each consumer's installed tarball.
  let snippets = 0;
  const dashboard = join(folder, 'Dashboard.tsx');
  await copyFile('packages/create-limiui/templates/Dashboard.tsx', dashboard);
  files.push(dashboard);
  for (const doc of ['README', 'ui/README', 'docs/patterns', 'docs/customization', 'docs/coding-assistants']) {
    const suffixes = doc === 'README' ? ['.md', '.zh-CN.md'] : ['.md', '.en.md'];
    for (const suffix of suffixes) {
      const source = await readFile(doc + suffix, 'utf8');
      const blocks = [...source.matchAll(/^```tsx\r?\n([\s\S]*?)^```/gm)];
      assert.ok(blocks.length, 'Missing TSX in ' + doc + suffix);
      for (const [index, [, code]] of blocks.entries()) {
        const path = join(folder, doc.replace('/', '-') + suffix + '-' + index + '.tsx');
        await writeFile(path, code);
        files.push(path);
        snippets++;
      }
    }
  }
  const icons = join(folder, 'icons.tsx');
  await writeFile(icons, `
    import 'limiui/tokens.css';
    import { Icon, iconNames, FileIcon, getFileIconName, type FileIconName, type IconName, type IconProps } from 'limiui/icons';
    const name: IconName = 'download';
    const props: IconProps = { name, animated: true };
    const pdf: FileIconName = getFileIconName('报告.pdf');
    export const samples = [<Icon {...props} />, <Icon name={pdf} />, <FileIcon fileName="笔记.md" />, ...iconNames.map(key => <Icon name={key} key={key} />)];
  `);
  files.push(icons);
  run(cwd,process.execPath,[tscPath(cwd),'--ignoreConfig','--noEmit','--strict','--target','es2022','--lib','esnext,dom,dom.iterable',
    '--module','esnext','--moduleResolution','bundler','--jsx','react-jsx',...files]);
  const client = join(folder,'compiled.mjs');
  await build({
    stdin:{contents: demos.map((d,i) => 'export {default as demo' + i + '} from "./' + i + '";').join('\n'),resolveDir:folder},
    bundle:true,jsx:'automatic',format:'esm',outfile:client,external:['react'],
  });
  await writeFile(join(folder,'render.mjs'), "import React from 'react'; import {renderToStaticMarkup} from 'react-dom/server';" +
    "import * as demos from './compiled.mjs'; export const version = React.version;" +
    "export const results = Object.values(demos).map(Demo => renderToStaticMarkup(React.createElement(Demo)));");
  const result = await import(pathToFileURL(join(folder,'render.mjs')).href);
  assert.equal(result.results.length,demos.length);
  assert.ok(result.results.every(html => html.length > 0));
  console.log('React ' + result.version + ' · ' + result.results.length + ' examples and ' + snippets + ' Markdown snippets passed');
}

try {
  for (const [i, archive] of ['limiui-chat-starter-', 'limiui-interviews-', 'limiui-dashboard-', 'limiui-workflow-', 'limiui-sites-'].entries()) {
    const files = unzipSync(await readFile('build/ui/' + archive + version + '.zip'));
    const dir = join(work, archive.split('/').at(-1).slice(0,-1));
    for (const [name,data] of Object.entries(files)) {
      const path = resolve(work,name);
      assert.ok(path.startsWith(dir + sep));
      await mkdir(resolve(path, '..'),{recursive:true});
      await writeFile(path,data);
    }
    // Test the candidate only in the extracted copy. The shipped manifest uses npm.
    const manifest = join(dir, 'package.json');
    const app = JSON.parse(await readFile(manifest, 'utf8'));
    assert.equal(app.dependencies.limiui, version);
    const filename = 'limiui-' + version + '.tgz';
    const candidate = process.argv.includes('--npm') ? 'build/npm' : 'build/ui';
    await copyFile(join(candidate, filename), join(dir, filename));
    app.dependencies.limiui = 'file:./' + filename;
    await writeFile(manifest, JSON.stringify(app));
    if (i >= 2) {
      const check = async () => assert.match(await readFile(join(dir,'index.html'),'utf8'),i===2?/模型用量/:i===3?/写作工作台/:/产品主页与着陆页/);
      await check();
      run(dir,'npm',install);
      run(dir,'npm',['run','check']);
      run(dir,'npm',['run','build']);
      await check();
      console.log(['Dashboard','Workflow','Sites'][i-2] + ' offline build passed');
      continue;
    }
    // Both the shipped runtime and the regenerated project must work.
    run(dir,process.execPath,['--test','service.test.mjs']);
    run(dir,'npm',install);
    run(dir,'npm',['run','check']);
    run(dir,'npm',['run','build']);
    run(dir,'npm',['test']);
    if (!i) {
      await verifyExamples(dir);
    } else {
      run(dir,'npm',[...install,'--no-save','react@18.3.1','react-dom@18.3.1','@types/react@18.3.23','@types/react-dom@18.3.7']);
      run(dir,'npm',['run','check']);
      await verifyExamples(dir);
    }
  }
} finally { await rm(work,{recursive:true,force:true}); }
