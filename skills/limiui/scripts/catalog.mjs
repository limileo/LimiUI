// Shared by the portable skill, the stdio server and the documentation builder.
// Read the installed data without importing or evaluating application code.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';

export function projectCatalog(cwd) {
  const local = createRequire(resolve(cwd, 'package.json'));
  let directory;
  try {
    directory = dirname(local.resolve('limiui/catalog.json'));
  } catch {
    throw Error('Cannot resolve limiui/catalog.json. Run in an app with LimiUI installed or check the project path.');
  }
  return openCatalog(directory);
}

// Keep inline signatures too. Several blocks have no separate *Props alias.
function blockDeclarations(source) {
  const exports = new Map();
  for (const chunk of source.split(/^(?=export )/m)) {
    const match = chunk.match(/^export (?:type|declare function) (\w+)/);
    if (match) exports.set(match[1], chunk.trim());
  }
  return name => {
    if (!exports.has(name)) throw Error('Missing declaration for ' + name);
    const selected = new Set([name]);
    for (const key of selected) {
      for (const token of exports.get(key).match(/\b\w+\b/g)) {
        if (exports.has(token)) selected.add(token);
      }
    }
    return [...exports].filter(([key]) => selected.has(key)).map(([, text]) => text).join('\n');
  };
}

const normalize = text => text.toLowerCase().replace(/[\s_/-]+/g, '');
const kinds = ['component', 'block', 'recipe'];
const aliases = {
  'blocks/composer': 'AI input chat input message composer 智能输入框 对话输入框',
  sender: 'message input prompt',
  'date-picker': 'calendar 日历',
  'composer-attachments': 'file upload 文件上传',
  'activity-calendar': 'contribution graph 活动热力图',
};

export function openCatalog(directory, site = 'https://ui.limi.art') {
  const read = file => readFileSync(join(directory, file), 'utf8');
  const { version, demos, package: pkg } = JSON.parse(read('catalog.json'));
  const tokens = JSON.parse(read('tokens.json'));
  if (pkg !== 'limiui' || !version || tokens.version !== version || !Array.isArray(demos) || !demos.length) {
    throw Error('Expected matching LimiUI catalog and design tokens.');
  }
  const declaration = blockDeclarations(read('blocks.d.ts'));
  const summary = ({ id, kind, name, title, path, description }) => ({
    id, kind, name, title, description, docs: site + path + '/',
  });
  const find = key => {
    const match = demos.find(d => [d.id, d.name, d.title].some(value => value.toLowerCase() === key.trim().toLowerCase()));
    if (!match) throw Error('Unknown LimiUI entry. Search for its ID or exact name first.');
    return match;
  };
  function search({ query = '', kind, limit = 8 } = {}) {
    if (kind && !kinds.includes(kind)) throw Error('Use component, block or recipe.');
    if (!Number.isInteger(limit) || limit < 1 || limit > 20) throw Error('Limit must be 1–20.');
    const text = normalize(query);
    const words = query.toLowerCase().split(/\s+/).map(normalize).filter(Boolean);
    function rank(d) {
      if (!text) return 1;
      const names = [d.name, d.id, d.title].map(normalize);
      if (names.includes(text)) return 100;
      if (names.some(name => name.includes(text))) return 80;
      const hints = normalize(aliases[d.id] ?? '');
      if (hints.includes(text)) return 60;
      const fields = [...names, hints, normalize(d.group ?? ''), normalize(d.description), ...(d.related ?? []).map(normalize)];
      return words.every(w => fields.some(field => field.includes(w))) ? 20 : 0;
    }
    const ranked = demos.filter(d => !kind || d.kind === kind)
      .map(d => ({ d, score: rank(d) })).filter(r => r.score).sort((a, b) => b.score - a.score);
    return { version, total: ranked.length, results: ranked.slice(0, limit).map(({ d }) => summary(d)) };
  }

  function component(key) {
    const d = find(key);
    const module = d.kind === 'block' ? 'limiui/blocks' : 'limiui';
    return {
      version, ...summary(d),
      usage: d.kind === 'recipe' ? 'Copy the TSX into your project. This recipe has no package export.'
        : "import { " + d.name + " } from '" + module + "';",
      styles: d.kind === 'block' ? ['limiui/styles.css', 'limiui/blocks.css'] : ['limiui/styles.css'],
      ...(d.props && { props: d.props.map(([name, type, notes]) => ({ name, type, notes })) }),
      ...(d.kind === 'block' && { declaration: declaration(d.name) }),
      related: d.related ?? [],
      playground: site + '/playground/?example=' + encodeURIComponent(d.id),
    };
  }

  function example(key) {
    const { id, name, kind, example: code } = find(key);
    return { version, id, name, kind, language: 'tsx', code };
  }

  function designTokens({ group = 'semantic', filter = '' } = {}) {
    if (!['light', 'darkOverrides', 'motion', 'semantic', 'typography'].includes(group)) {
      throw Error('Unknown token group.');
    }
    const subset = values => Object.fromEntries(Object.entries(values)
      .filter(([name]) => name.toLowerCase().includes(filter.toLowerCase())));
    const values = group === 'typography'
      ? Object.fromEntries(Object.entries(tokens[group]).map(([locale, vars]) => [locale, subset(vars)]))
      : subset(tokens[group]);
    return { version, group, values };
  }

  return { version, search, component, example, designTokens };
}
