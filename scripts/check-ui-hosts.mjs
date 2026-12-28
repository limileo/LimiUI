// Run against the packed tarball in two separate, otherwise empty projects.
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { readFile, writeFile, mkdtemp, mkdir, rm, cp, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';

const read = path => readFile(path, 'utf8');
const { version } = JSON.parse(await read('ui/package.json'));
const tarball = 'limiui-' + version + '.tgz';
const styles = "import 'limiui/styles.css';\nimport 'limiui/blocks.css';\n";
const demo = [
  "'use client';",
  "import React from 'react';",
  "import { Button } from 'limiui';",
  "import { Icon } from 'limiui/icons';",
  "import { AIComposer } from 'limiui/blocks';",
  "export default function Demo() { return <main><Button><Icon name='send' animated />LimiUI example</Button><AIComposer onSubmit={()=>{}} /></main>; }",
].join('\n');

for (const [host, release] of [['vite','7.3.8'],['next','16.4.5']]) {
  const cwd = await mkdtemp(join(tmpdir(),'limiui-' + host + '-'));
  const put = (file,text) => writeFile(join(cwd,file),text);
  const npm = args => execFileSync('npm',args,{cwd, stdio:'inherit',
    env:{...process.env, NODE_PATH:'', NEXT_TELEMETRY_DISABLED:'1'}});
  try {
    await cp('build/ui/' + tarball,join(cwd,tarball));
    const react = host === 'vite' ? '19.1.0' : '19.2.7';
    await put('package.json',JSON.stringify({name:'local-' + host, type:'module', private:true, scripts: {build: host+' build'},
      dependencies: {react,'react-dom':react,limiui:'file:./'+tarball,[host]:release}}));
    await put('demo.jsx',host === 'vite' ? demo.substring(demo.indexOf('import')) : demo);
    if(host==='vite'){
      await put('index.html','<!doctype html><html lang="zh-CN"><body><div id="root"></div><script type="module" src="/main.jsx"></script></body></html>');
      await put('main.jsx',styles+"import React from 'react'; import {createRoot} from 'react-dom/client'; import Demo from './demo.jsx'; createRoot(document.getElementById('root')).render(<Demo/>);");
    } else {
      await mkdir(join(cwd,'app'));
      await put('app/layout.jsx',styles+'export default function Layout({children}) { return <html lang="zh-CN"><body>{children}</body></html> }');
      await put('app/page.jsx',"import Demo from '../demo.jsx'; export default function Page(){ return <Demo/> }");
    }
    npm(['install','--ignore-scripts','--no-audit','--no-fund','--no-package-lock']);
    npm(['run','build']);
    if(host==='next'){
      const html = await read(join(cwd,'.next/server/app/index.html'));
      assert.ok(html.includes('LimiUI example') && html.includes('limi-composer') && html.includes('data-limi-icon="send"'));
    }
    const assets = join(cwd,host==='vite' ? 'dist/assets' : '.next/static');
    const css = (await Promise.all((await readdir(assets,{recursive:true})).filter(f=>f.endsWith('.css')).map(f=>read(join(assets,f))))).join('\n');
    assert.ok(css.includes('.limi-button') && css.includes('.limi-block') && css.includes('--limi-squircle-scale') && css.includes('--limi-icon-to'));
    console.log(host+' '+release+' passed');
  } finally { await rm(cwd,{recursive:true,force:true}); }
}
