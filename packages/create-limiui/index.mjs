#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { createInterface } from 'node:readline/promises';
import { execFileSync } from 'node:child_process';
import { createProject } from './project.mjs';
import manifest from './package.json' with { type: 'json' };

const help = `create-limiui [directory] [options]

  --lang zh|en                  Language / 语言
  --framework vite|next         Framework / 框架
  --template blank|ai|dashboard Starter / 模板
  --tools codex,cursor,claude   Project rules / 项目规则 (none, all)
  --install | --no-install      Install dependencies / 安装依赖
  -y, --yes                     Use defaults / 使用默认选项
  -v, --version                 Version / 版本
  -h, --help                    Help / 帮助
`;

async function main() {
  const { values, positionals } = parseArgs({
    options: {
      framework: { type: 'string' }, template: { type: 'string' },
      lang: { type: 'string' }, tools: { type: 'string' },
      yes: { type: 'boolean', short: 'y' }, install: { type: 'boolean' },
      'no-install': { type: 'boolean' }, help: { type: 'boolean', short: 'h' },
      version: { type: 'boolean', short: 'v' },
    }, allowPositionals: true,
  });
  if (values.help) return console.log(help);
  if (values.version) return console.log(manifest.version);
  if (positionals.length > 1 || (values.install && values['no-install'])) throw Error(help);
  const interactive = !values.yes && process.stdin.isTTY && process.stdout.isTTY;
  const rl = interactive && createInterface({ input: process.stdin, output: process.stdout });
  rl && rl.on('SIGINT', () => { rl.close(); process.exitCode = 130; });
  async function ask(value, label, fallback, choices) {
    if (value === undefined && rl) {
      const answer = (await rl.question(label + ' (' + fallback + ') ')).trim();
      value = choices?.[Number(answer) - 1] ?? (answer || fallback);
    }
    value ??= fallback;
    if (!value || (choices && !choices.includes(value))) throw Error(label);
    return value;
  }

  let dir, lang, framework, template, tools, install;
  const t = (zh, en) => lang === 'zh' ? zh : en;
  try {
    lang = await ask(values.lang, 'Language / 语言  1 English  2 简体中文', 'en', ['en', 'zh']);
    dir = await ask(positionals[0], t('新目录', 'New directory'), 'my-limiui-app');
    framework = await ask(values.framework, t('框架', 'Framework') + '  1 Vite  2 Next.js', 'vite', ['vite','next']);
    template = await ask(values.template, t('模板  1 空白  2 AI 工作台  3 数据看板',
      'Starter  1 Blank  2 AI workspace  3 Dashboard'), 'blank', ['blank','ai','dashboard']);
    const selection = await ask(values.tools, t('项目规则，逗号分隔', 'Project rules, comma separated') +
      ' [codex,cursor,claude,all,none]', 'none');
    const supported = ['codex','cursor','claude'];
    tools = selection === 'all' ? supported : selection === 'none' ? [] : selection.split(',').map(s => s.trim());
    if (tools.some(tool => !supported.includes(tool))) throw Error('--tools codex,cursor,claude | all | none');
    install = values.install || (!values['no-install'] && interactive &&
      await ask(undefined, t('用 npm 安装依赖？', 'Install dependencies with npm?') + ' y/n', 'y', ['y','n']) === 'y');
  } finally {
    rl && rl.close();
  }
  await createProject({ dir, framework, template, lang, tools });
  console.log(t('项目已创建', 'Project created'), dir);
  let installed = false;
  try {
    if (install) {
      const args = ['install', '--no-audit', '--no-fund'];
      if (process.platform === 'win32') {
        execFileSync('cmd.exe', ['/d', '/c', 'npm', ...args], { cwd: dir, stdio: 'inherit' });
      } else {
        execFileSync('npm', args, { cwd: dir, stdio: 'inherit' });
      }
      installed = true;
    }
  } finally {
    const path = /^[\w./-]+$/.test(dir) ? dir : "'" + dir.replaceAll("'", "'\\''") + "'";
    console.log('\ncd ' + path + (installed ? '' : '\nnpm install') + '\nnpm run dev');
  }
}

main().catch(error => {
  console.error('create-limiui · ' + error.message);
  process.exitCode = 1;
});
