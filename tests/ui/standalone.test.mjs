import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, realpathSync } from 'node:fs';
import { sep } from 'node:path';
import { build } from 'esbuild';

const readJSON = path => JSON.parse(readFileSync(path,'utf8'));

test('公开入口只引用组件目录及 React，不依赖文档、模板或本机文件', async () => {
  const source = realpathSync('src/components/ui') + sep;
  const {metafile} = await build({
    entryPoints: ['index.ts', 'blocks.tsx', 'icons.tsx'].map(file => source + file),
    bundle: true, packages: 'external', write: false, metafile: true, outdir: 'unused', format: 'esm',
  });
  for (const [file, {imports}] of Object.entries(metafile.inputs)) {
    assert.ok(realpathSync(file).startsWith(source), file);
    for (const imp of imports) {
      if (imp.external) assert.match(imp.path, /^react(\/jsx-(dev-)?runtime)?$/);
    }
  }
});

test('版本号、安装说明和设计变量与独立组件包一致', () => {
  const pkg = readJSON('build/ui/package/package.json');
  assert.equal(readJSON('package.json').version, pkg.version);
  assert.ok(readFileSync('README.md','utf8').includes('npm install ./limiui-'+pkg.version+'.tgz'));
  const tokens = readJSON('build/ui/package/tokens.json');
  const names = new Set([...Object.keys(tokens.light), ...Object.keys(tokens.semantic), ...Object.keys(tokens.motion)]);
  for (const group of [tokens.light, tokens.darkOverrides, tokens.semantic, tokens.motion]) {
    for (const [name,value] of Object.entries(group)) {
      assert.ok(name.startsWith('--limi-'), name);
      for (const [,ref] of value.matchAll(/var\((--[\w-]+)/g)) {
        assert.ok(names.has(ref) && ref !== name, name + ' -> ' + ref);
      }
    }
  }
});
