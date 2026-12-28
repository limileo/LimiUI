# create-limiui

[English](#quick-start) · [简体中文](#快速开始) · [LimiUI](https://ui.limi.art/)

## Quick start

Use Node.js 22.12 or later. Run the wizard in a parent directory and choose a **new** folder. Choose Vite or Next.js App Router, a React and TypeScript starter, English or Simplified Chinese, and optional project rules. The wizard can run npm install for you.

```sh
npx create-limiui@latest
```

For a reproducible setup, pass the choices as flags. With `--yes` or without a terminal, installation requires `--install`.

```sh
npx create-limiui@latest my-app --framework next --template ai --lang en --tools codex --yes --install
cd my-app
npm run dev
```

| Flag | Values | Default |
| --- | --- | --- |
| `--framework` | `vite`, `next` | `vite` |
| `--template` | `blank`, `ai`, `dashboard` | `blank` |
| `--lang` | `en`, `zh` | `en` |
| `--tools` | `codex,cursor,claude` in any combination, `none`, `all` | `none` |
| `--install` / `--no-install` | Install dependencies / skip installation | Ask in terminal |

Run `npm run check` and `npm run build` inside your project. AI replies are simulated locally. Keep credentials on your server. The dashboard uses fictional data. Optional rules are project files only. Codex uses `AGENTS.md`, Cursor uses `.cursor/rules/limiui.mdc`, and Claude Code uses `CLAUDE.md`.

## 快速开始

使用 Node.js 22.12 或更高版本。在父目录执行 `npx create-limiui@latest`，按提示选择新目录、框架、模板、语言和可选的项目规则。已有目录不会被覆盖。也可以直接创建中文数据看板。

```sh
npx create-limiui@latest my-board --framework vite --template dashboard --lang zh --yes --install
cd my-board
npm run dev
```

默认生成英文空白项目。使用 `--yes` 或非交互终端时，只有指定 `--install` 才会安装依赖。跳过安装时先运行 `npm install`。用 `npm run check` 检查类型，`npm run build` 构建。AI 工作台使用本地模拟回复，看板使用示例数据。助手配置仅写入新项目，不修改全局设置。

[Documentation](https://ui.limi.art/guide/) · [Source](https://github.com/limileo/LimiUI) · MIT
