---
name: limiui
description: Build or review React interfaces using LimiUI (limiui), including AI chat composers, dashboards, forms and design tokens. Use when the user requests LimiUI or the app already uses it. 适用于使用 LimiUI 的 React 组件与页面开发。
---

# LimiUI

Start in the consumer app. Check its package version, framework and styling entry point. Respect the project’s existing UI choices.

## Look up the installed API

With LimiUI MCP connected, use `search_components`, `get_component`, `get_example` and `get_tokens`. Compare the returned version with the app’s version. If the two differ, use the installed package.

Without MCP, run [the lookup script](scripts/lookup.mjs) from the app directory. Replace `$SKILL_DIR` with the directory that contains this file. The script needs Node.js and the app’s existing `limiui` installation.

```sh
node "$SKILL_DIR/scripts/lookup.mjs" search "chat input"
node "$SKILL_DIR/scripts/lookup.mjs" component AIComposer
node "$SKILL_DIR/scripts/lookup.mjs" example blocks/composer
node "$SKILL_DIR/scripts/lookup.mjs" tokens light radius
```

For a project still choosing dependencies, start with [the text index](https://ui.limi.art/llms.txt). Treat sample replies as fictional content, including the archived installation text in the 1.0.0 ChatAssistant recipe. For a new install use `npm install limiui`. Follow the installed TypeScript declarations for exact prop types. Ask before changing the app’s dependencies if the task does not already cover installation.

## Adapt the example

- `component` entries use named imports from `limiui`. Icons use `limiui/icons`. Load `limiui/styles.css` once.
- `block` entries use `limiui/blocks`. Load `limiui/blocks.css` after the base CSS. For `AIComposer`, check `SenderProps` as well as `AIComposerProps` and keep the host’s permission and model state.
- `recipe` entries are source examples. Adapt the returned TSX locally without importing the recipe name from the package.
- Keep interactive Next.js components behind a client boundary and global CSS at the app entry. Match `LimiProvider` locale to `lang`. Translate authored labels, preserve form values and reuse existing theme and motion tokens.
- Keep simulated replies, uploads and permissions clearly identified until backed by the app. Handle model credentials on the server.

Run the app’s type check and build. For UI changes check narrow widths, keyboard focus and the relevant loading, empty or error states. Report the tested version and any unverified behavior.
