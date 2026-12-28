import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { openCatalog } from '../../skills/limiui/scripts/catalog.mjs';

const read = file => readFileSync(file, 'utf8');
const pkg = 'build/ui/package';
const site = 'build/ui/site';
const catalog = openCatalog(pkg);
const { demos, version } = JSON.parse(read(pkg + '/catalog.json'));

test('AI references provide the exact catalog sources, import paths and block declarations', async () => {
  const index = read(site + '/llms.txt');
  const full = read(site + '/llms-full.txt');
  for (const content of [index, full]) assert.ok(content.startsWith('\uFEFF# LimiUI '));
  const components = await import('../../build/ui/package/index.js');
  const blocks = await import('../../build/ui/package/blocks.js');
  for (const d of demos) {
    const info = catalog.component(d.name);
    assert.equal(info.id, d.id);
    assert.equal(catalog.search({ query: d.name, limit: 1 }).results[0].id, d.id);
    const md = read(site + d.path + '.md');
    assert.ok(index.includes('](' + d.path + '.txt)'));
    assert.equal(read(site + d.path + '.txt'), '\uFEFF' + md);
    assert.ok(read(site + d.path + '/index.html').includes('type="text/markdown" href="' + d.path + '.md"'));
    assert.ok(full.includes(md) && md.includes(d.example.trimEnd()));
    assert.ok(md.includes(info.usage) && md.includes(info.playground));
    if (d.kind === 'recipe') {
      assert.ok(!Object.hasOwn(components, d.name) && !Object.hasOwn(blocks, d.name));
      assert.match(info.usage, /^Copy/);
    } else if (d.kind === 'block') {
      assert.ok(Object.hasOwn(blocks, d.name));
      assert.ok(info.declaration.includes('function ' + d.name + '('));
      assert.ok(md.includes(info.declaration));
    } else {
      assert.ok(Object.hasOwn(components, d.name));
      assert.equal(info.props.length, d.props.length);
    }
  }
});

async function connect(t, args = []) {
  const client = new Client({ name: 'limiui-integration-test', version });
  t.after(() => client.close());
  await client.connect(new StdioClientTransport({
    command: process.execPath, args: [resolve('scripts/limiui-mcp.mjs'), ...args],
  }));
  return client;
}

test('MCP client discovers four read-only tools and retrieves API, TSX, recipes and tokens over stdio', async t => {
  const client = await connect(t);
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map(t => t.name).sort(), ['get_component', 'get_example', 'get_tokens', 'search_components']);
  assert.ok(tools.every(t => t.annotations.readOnlyHint && !t.annotations.openWorldHint));
  const call = (name, args) => client.callTool({ name, arguments: args });
  for (const query of ['智能输入面板', 'chat input', 'AIComposer']) {
    const { structuredContent } = await call('search_components', { query, limit: 1 });
    assert.equal(structuredContent.results[0].id, 'blocks/composer');
    assert.equal(structuredContent.results.length, 1);
  }
  const { structuredContent: api } = await call('get_component', { id: 'blocks/composer' });
  assert.equal(api.version, version);
  assert.match(api.declaration, /AIComposerProps = Omit<SenderProps/);
  assert.deepEqual(api.styles, ['limiui/styles.css','limiui/blocks.css']);
  const { structuredContent: tokens } = await call('get_tokens', { group: 'light', filter: 'radius-table' });
  assert.deepEqual(tokens.values, { '--limi-radius-table': '12px' });
  const recipes = await call('search_components', { kind: 'recipe' });
  assert.equal(recipes.structuredContent.total, demos.filter(d => d.kind === 'recipe').length);
  assert.ok((await call('get_component', { id: 'does-not-exist' })).isError);
  assert.ok((await call('search_components', { limit: 99 })).isError);
  for (const d of demos) {
    const result = await call('get_example', { id: d.id });
    assert.equal(result.structuredContent.code, d.example);
    assert.equal(result.content[0].text, d.example);
  }
});

test('Agent Skill and MCP use an explicitly selected app version without executing its JavaScript', async t => {
  const work = mkdtempSync(join(tmpdir(), 'limiui-skill-'));
  t.after(() => rmSync(work, { recursive: true, force: true }));
  const dir = join(work, 'node_modules', 'limiui');
  mkdirSync(dir, { recursive: true });
  cpSync('skills/limiui', join(work, 'skill'), { recursive: true });
  const lookup = (...args) => execFileSync(process.execPath, ['skill/scripts/lookup.mjs', ...args],
    { cwd: work, encoding: 'utf8', stdio: 'pipe' });
  assert.throws(() => lookup('search', 'Button'), /Cannot resolve/);
  for (const file of ['package.json', 'blocks.d.ts']) cpSync(join(pkg, file), join(dir, file));
  for (const file of ['catalog.json', 'tokens.json']) {
    const data = JSON.parse(read(join(pkg, file)));
    data.version = '1.0.0-fixture';
    writeFileSync(join(dir, file), JSON.stringify(data));
  }
  const client = await connect(t, ['--project', work]);
  const result = await client.callTool({ name: 'get_component', arguments: { id: 'AIComposer' } });
  assert.equal(result.structuredContent.version, '1.0.0-fixture');
  assert.deepEqual(JSON.parse(lookup('component', 'AIComposer')), result.structuredContent);
  assert.equal(lookup('example', 'blocks/composer'), catalog.example('AIComposer').code);
  assert.equal(JSON.parse(lookup('search', '日期选择器')).results[0].name, 'DatePicker');
  assert.ok(JSON.parse(lookup('tokens', 'typography')).values['en-US']);
  assert.throws(() => lookup('example', 'not-a-component'), /Unknown LimiUI entry/);
});
