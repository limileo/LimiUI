# Use LimiUI with a coding assistant

[Home](../README.md) · [简体中文](coding-assistants.md)

Have your assistant inspect the installed catalog before it generates UI. This example uses LimiUI 1.0.1 with React 18.2 through 19 and an ESM bundler with CSS support. For a new app, follow the [quick start](getting-started.en.md) first.

## Connect the MCP server

The [local server](../scripts/limiui-mcp.mjs) uses stdio and offers four read-only tools. It reads the catalog, design tokens and block declarations at startup. It runs from a checkout with Node.js 22.12+.

```sh
git clone https://github.com/limileo/LimiUI.git
cd LimiUI
npm ci
npm run build
```

For [Codex CLI](https://developers.openai.com/codex/mcp/), run this from the checkout in a POSIX shell to register the built catalog. Keep the checkout in place. Remove the registration with `codex mcp remove limiui`.

```sh
codex mcp add limiui -- node "$PWD/scripts/limiui-mcp.mjs"
```

To use an app’s installed version, append `--project /absolute/path/my-app` to the command. The server stops if it cannot load that project’s catalog. Restart after changing versions. For clients using `mcpServers` JSON, merge the following entry into the existing configuration and replace both paths. Omit the last two arguments to use the repository build.

```json
{
  "mcpServers": {
    "limiui": {
      "command": "node",
      "args": ["/absolute/path/LimiUI/scripts/limiui-mcp.mjs", "--project", "/absolute/path/my-app"]
    }
  }
}
```

Try asking “Find the chat input, inspect its props, show the TSX and look up table radius tokens.” Expect `search_components` to return `blocks/composer`, `get_component` to include `AIComposerProps`, `get_example` to return TSX and `get_tokens` to return matching variables with group `light` and filter `radius`. All four return the catalog version in structured results.

## Use the Agent Skill

Copy the entire [skill folder](../skills/limiui/SKILL.md), including `scripts/`, to `.agents/skills/limiui` in the app for [Codex](https://developers.openai.com/codex/skills/). Check for an existing copy first. Start a new session and ask “Use $limiui to add a chat composer with attachments.” The skill also works without MCP. Try its helper from the app root after installing LimiUI.

```sh
node .agents/skills/limiui/scripts/lookup.mjs search "chat input"
node .agents/skills/limiui/scripts/lookup.mjs component AIComposer
node .agents/skills/limiui/scripts/lookup.mjs example blocks/composer
node .agents/skills/limiui/scripts/lookup.mjs tokens light radius
```

## Share a reference link

Give a web-enabled assistant the [short index](https://ui.limi.art/llms.txt), a [single Markdown example](https://ui.limi.art/blocks/composer.txt) or the [complete reference](https://ui.limi.art/llms-full.txt). Use the short index for discovery and fetch just the examples you need.

The ChatAssistant recipe in `limiui@1.0.0` contains an older sample reply about downloads. The packaged example uses npm starting in 1.0.1. Follow the quick start for installation.

## Share project instructions

For a new app, run `npx create-limiui@latest` and select your assistants. You can also pass any combination with `--tools codex,cursor,claude`. Only the requested files are written in the new directory.

Merge [these LimiUI instructions](../packages/create-limiui/templates/limiui-instructions.md) into `AGENTS.md` at the root of **your application**. Keep your team's existing rules. All three tools can share this file.

- [Codex](https://developers.openai.com/codex/guides/agents-md/) reads applicable instructions from the project root down to the working directory at session start. Check for an `AGENTS.override.md` that takes precedence in the same directory.
- [Cursor](https://cursor.com/docs/context/rules) supports a root `AGENTS.md`. For narrower scope, put the instructions in a project rule under `.cursor/rules/` and specify which files it applies to.
- [Claude Code](https://code.claude.com/docs/en/memory) can import the shared file. Add `@AGENTS.md` on its own line in the root `CLAUDE.md` once.

Start a new session and ask “Where does this project keep LimiUI examples? Which styles should I load?” Check that the assistant identifies the files.

## Look up the installed API

Run these commands from the app root. Skip installation if your project already pins a version.

```sh
npm install limiui
```

```sh
node -e 'const {demos}=require("limiui/catalog.json"); console.log(demos.find(d => d.name === "LineChart").example)'
```

Each entry in `demos` contains `name`, `kind` and `example`. Component entries include `props`. Check `blocks.d.ts` for block signatures. Import components from `limiui`, icons from `limiui/icons` and blocks from `limiui/blocks`. Copy entries of kind `recipe` into your app. Use the [online text index](https://ui.limi.art/llms.txt) to find more documentation. Follow the installed exports and type declarations if versions differ.

## Try a request dashboard

> Inspect the installed LimiUI catalog. Build a request dashboard with Card, Metric, SegmentedControl and LineChart. Use 14 consecutive days of fictional data and show the latest seven by default. Keep the total and chart in sync. Handle empty data separately from zero requests. Preserve the period when switching from Chinese to English. Check keyboard navigation and a 320px viewport, then run this project's type check and build.

For a runnable reference, save [Dashboard.tsx](../packages/create-limiui/templates/Dashboard.tsx) beside `App.tsx` and use the following entry. If your app already loads the stylesheet globally, keep the existing import. In Next.js App Router, load global styles in the root layout and keep `'use client'` on the dashboard.

```tsx
import 'limiui/styles.css';
import { LimiProvider, type LimiLocale } from 'limiui';
import Dashboard from './Dashboard';

export default function App({ locale = 'zh-CN' }: { locale?: LimiLocale }) {
  return (
    <main lang={locale} style={{ maxWidth: 720, margin: '0 auto', padding: 16 }}>
      <LimiProvider locale={locale}>
        <Dashboard />
      </LimiProvider>
    </main>
  );
}
```

## Check the result

- The sample totals **9,930** requests over seven days and **16,910** over 14 days. Check the date range on the chart and try switching periods with the keyboard.
- With 14 days selected, change `locale` to `en-US`. Check numbers, date labels and accessible names. On a narrow screen the period control can wrap below the total.
- Pass `days={[]}` to see “No request data” in English. A populated series of zeros should display a total of 0. Supply one record per consecutive day, oldest first.
- For blocks, load `limiui/blocks.css` after the base styles. See [customization](customization.en.md) for theme and motion settings. If a sample disagrees with the API, [report a docs issue](https://github.com/limileo/LimiUI/issues/new?template=docs.yml).
