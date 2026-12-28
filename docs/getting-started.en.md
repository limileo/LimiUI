# Use LimiUI in a React app

[Home](../README.md) · [简体中文](getting-started.md)

Try a component in the [Playground](https://ui.limi.art/playground/?lang=en). Edit the TSX, preview the result and copy the code into your app.

The preview runs in your browser with React, LimiUI, icons and blocks. Use Ctrl+Enter or ⌘+Enter to run manually. Drafts stay in the current tab. Run your project’s type checker before shipping.

## Install from npm

Run this command in your React app directory.

```sh
npm install limiui
```

Import `limiui/styles.css` once in your entry point. Try the [date picker example](../README.md#start) or browse the [component docs](https://ui.limi.art/components/?lang=en). Use matching React and React DOM versions from 18.2 through 19 and a bundler with ESM and CSS support.

## Create a TypeScript project

Run [create-limiui](../packages/create-limiui/README.md) in a parent directory with Node.js 22.12 or later. No repository checkout is required. Choose English or Simplified Chinese in the wizard. Assistant rules are opt-in.

```sh
npx create-limiui@latest
```

Or run either example below. The generator stops if the directory exists. When omitting `--install`, run `npm install` in the new directory first.

### Vite dashboard

```sh
npx create-limiui@latest my-board --framework vite --template dashboard --lang en --yes --install
cd my-board
npm run dev
```

The entry point `main.tsx` imports styles. Edit `Dashboard.tsx` to replace the sample data. Switch between 7 and 14 days to update the chart and total together.

### Next.js AI workspace

```sh
npx create-limiui@latest my-chat --framework next --template ai --lang en --yes --install
cd my-chat
npm run dev
```

`app/layout.tsx` loads styles and `App.tsx` defines the client boundary. Send a message or stop a simulated reply in `Workspace.tsx`. Keep model credentials on your server. Use `--template blank` for a blank app. Add `--tools codex,cursor,claude` to generate [project rules](coding-assistants.en.md).

Run `npm run check` and `npm run build` in the new app to verify types and the production build. For development run `npm run dev` and open the URL printed in your terminal.

## Choose imports

| Need | Import |
| --- | --- |
| Base controls | Named exports from `limiui` and one `limiui/styles.css` import in your app entry |
| Icons | `Icon` or `FileIcon` from `limiui/icons` |
| Importable blocks | Named exports from `limiui/blocks` with `limiui/blocks.css` after the base styles |
| Source examples | Copy the full standalone code from Blocks. The `@/components/ui` alias belongs to the repository |
| Design tokens alone | Import `limiui/tokens.css`. The full stylesheet already includes these variables |

[Choose components](patterns.en.md) · [Themes and languages](customization.en.md) · [Model service](model.en.md) · [Troubleshooting](faq.en.md)

## Build from source (optional)

Start in the LimiUI source root with Node.js 22 and npm. Dependency installation requires registry access or a populated cache.

```sh
npm ci
npm run build
```

- `build/ui/limiui-1.0.0.tgz` is the installable package with styles and type declarations.
- `build/ui/index.html` is a self-contained offline guide. Press ⌘ K or Ctrl K, search for `DatePicker` and open Code in standalone mode.
- `npm start` serves the [local guide](http://127.0.0.1:3101/guide?lang=en) after a build. `npm run dev` builds once before serving. Rebuild and refresh after source changes.

The repository's release planner uses npm by default. Run `npm run example -- vite my-vite` or `npm run example -- next my-next`, then `npm install` and `npm run dev` in the new folder. Compare the [Vite entry](examples/vite/main.jsx) with the [Next.js root layout](examples/next/app/layout.jsx). To test a local build, append `--offline` to the generator command after building. Other dependencies still require network access or a populated cache.

## Optional archive installation

Copy the archive next to the application’s `package.json` and run these commands there.

```sh
npm install ./limiui-1.0.0.tgz
npm ls limiui react react-dom
```

Keep the archive and lockfile together so other machines can resolve the `file:` path.
