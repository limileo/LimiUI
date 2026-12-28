# Use LimiUI in a React app

[Home](../README.en.md) · [简体中文](getting-started.md)

## Install from npm

Run this command in your React app directory.

```sh
npm install limiui
```

Import `limiui/styles.css` once in your entry point. Try the [date picker example](../README.en.md#start) or browse the [component docs](https://ui.limi.art/components/?lang=en). Use matching React and React DOM versions from 18.2 through 19 and a bundler with ESM and CSS support.

## Build from source (optional)

Start in the LimiUI source root with Node.js 22 and npm. Dependency installation requires registry access or a populated cache.

```sh
npm ci
npm run build
```

- `build/ui/limiui-1.0.0.tgz` is the installable package with styles and type declarations.
- `build/ui/index.html` is a self-contained offline guide. Press ⌘ K or Ctrl K, search for `DatePicker` and open Code in standalone mode.
- `npm start` serves the [local guide](http://127.0.0.1:3101/guide?lang=en) after a build. `npm run dev` builds once before serving. Rebuild and refresh after source changes.

## Start from scratch

Choose either path from the LimiUI root. The generator creates a fresh directory with source files, CSS and the current package. It stops if the directory already exists. You can move the whole directory outside the repository.

### Vite

```sh
npm run example -- vite build/my-vite
cd build/my-vite
npm install
npm run dev
```

The [HTML entry](examples/vite/index.html) contains the root element. [main.jsx](examples/vite/main.jsx) loads base styles, block styles and application styles in order, then mounts the app with `createRoot`. Keep your existing root in an established Vite app.

### Next.js App Router

```sh
npm run example -- next build/my-next
cd build/my-next
npm install
npm run dev
```

The [root layout](examples/next/app/layout.jsx) sets the initial language and loads global CSS. The [page](examples/next/app/page.jsx) remains a server component. The `'use client'` directive in [Demo.jsx](examples/Demo.jsx) creates a boundary for state and callbacks. Pass serializable initial values from the server.

### Check the result

Open the URL printed by the development server. Pick a release date, enter a note and submit. The preview shows both the date and the original text. Switch to English and dark mode. Your date and text should persist. This example keeps state in memory until refresh. Stop the dev server and run `npm run build` in the generated directory for a production build.

## Install from an archive

Copy the archive next to the application’s `package.json` and run these commands there.

```sh
npm install ./limiui-1.0.0.tgz
npm ls limiui react react-dom
```

Keep the archive and lockfile together so other machines can resolve the `file:` path.

## Choose imports

| Need | Import |
| --- | --- |
| Base controls | Named exports from `limiui` and one `limiui/styles.css` import in your app entry |
| Icons | `Icon` or `FileIcon` from `limiui/icons` |
| Importable blocks | Named exports from `limiui/blocks` with `limiui/blocks.css` after the base styles |
| Source examples | Copy the full standalone code from Blocks. The `@/components/ui` alias belongs to the repository |
| Design tokens alone | Import `limiui/tokens.css`. The full stylesheet already includes these variables |

[Choose components](patterns.en.md) · [Themes and languages](customization.en.md) · [Model service](model.en.md) · [Troubleshooting](faq.en.md)
