// Run against the packed tarball in two separate, otherwise empty projects.
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { copyFile, readFile, mkdtemp, rm, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';

const read = path => readFile(path, 'utf8');
for (const host of ['vite', 'next']) {
  const work = await mkdtemp(join(tmpdir(), 'limiui-' + host + '-'));
  const cwd = join(work, 'app-example');
  const npm = args => execFileSync('npm',args,{cwd, stdio:'inherit',
    env:{...process.env, NODE_PATH:'', NEXT_TELEMETRY_DISABLED:'1'}});
  try {
    execFileSync(process.execPath, ['scripts/create-example.mjs', host, cwd, '--offline'], { stdio: 'inherit' });
    const { dependencies } = JSON.parse(await read(join(cwd, 'package.json')));
    if (process.argv.includes('--npm')) {
      const filename = dependencies.limiui.replace(/^file:\.\//, '');
      assert.match(filename, /^limiui-[\w.-]+\.tgz$/);
      await copyFile(join('build/npm', filename), join(cwd, filename));
    }
    npm(['install','--ignore-scripts','--no-audit','--no-fund','--no-package-lock']);
    npm(['run','build']);
    if(host==='next'){
      const html = await read(join(cwd,'.next/server/app/index.html'));
      assert.ok(html.includes('发布计划') && html.includes('limi-composer') && html.includes('data-limi-icon="retry"'));
    }
    const assets = join(cwd,host==='vite' ? 'dist/assets' : '.next/static');
    const css = (await Promise.all((await readdir(assets,{recursive:true})).filter(f=>f.endsWith('.css')).map(f=>read(join(assets,f))))).join('\n');
    assert.ok(css.includes('.limi-button') && css.includes('.limi-block') && css.includes('--limi-squircle-scale') && css.includes('--limi-icon-to'));
    assert.ok(css.includes('.planner'));
    console.log(host, dependencies[host], 'passed');
  } finally { await rm(work,{recursive:true,force:true}); }
}
