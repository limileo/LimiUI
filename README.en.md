# LimiUI

[简体中文](README.md) · English · [Roadmap](ROADMAP.md) · [Changelog](CHANGELOG.md)

![The LimiUI homepage and live component gallery](docs/assets/limiui-en.png)

**A minimal React component library for modern digital products.**

Build AI workspaces, productivity tools, dashboards and creative apps with 89 components, 10 importable blocks, 4 source examples and 12 page templates. The package includes TypeScript declarations, light and dark themes, icons and SVG illustrations.

[ui.limi.art](https://ui.limi.art) is reserved for the upcoming documentation site. Until it launches, run the docs locally or open the offline build.

## Preview

Use Node.js 22 or newer and npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the [English preview](http://127.0.0.1:3101/?lang=en). The demos work with local sample data. You can explore them without a model key or account. Rebuild after editing source files. Choose English or Simplified Chinese from the language menu in the header or the homepage footer. Component previews, design and motion guides, blocks and templates follow the selected language.

- `/components` lets you inspect previews, source and prop types.
- `/blocks/composer` combines workspace selection, attachments, permissions, reasoning and voice input.
- `/templates/research` demonstrates authorization, streaming, citations and export with eight fictional interviews.
- `/templates` includes dashboards, product sites and AI workspaces.

## Use in a React app

Run `npm run build` and copy `build/ui/limiui-0.20.0.tgz` to the root of your app. Install the local archive with React 18.2 or 19. The package uses ESM and is currently distributed as a tarball.

```sh
npm install ./limiui-0.20.0.tgz
```

```tsx
import 'limiui/styles.css';
import { Button, DatePicker, LimiProvider } from 'limiui';

export function Schedule() {
  return (
    <LimiProvider locale="en-US" messages={{ '选择日期': 'Pick a date' }}>
      <form lang="en-US">
        <DatePicker name="date" />
        <Button type="submit">Schedule</Button>
      </form>
    </LimiProvider>
  );
}
```

`LimiProvider` sets built-in text, accessible labels and date formatting for its subtree. The default locale is `zh-CN`. The optional `messages` dictionary takes precedence over locale defaults. Keep numbered placeholders such as `{0}` intact. The application owns the text and data passed as props. Set the same `lang` on the document or the surrounding element to apply the matching typography. Use `useLimiLocale()` to read `locale`, `t` and `localize`. For labels you supply, use `localize('联网搜索', 'Web search')`. Keep user text and file names unchanged.

Import icons from `limiui/icons` and blocks from `limiui/blocks`. For blocks, load `limiui/blocks.css` after the base stylesheet.

## Build and test

| Command | Result |
| --- | --- |
| `npm run build` | Generates the package, site, offline docs, artwork and five starter projects |
| `npm start` | Serves the built site locally on port 3101 or `PORT` |
| `npm test` | Rebuilds and tests the components, examples and archives |
| `npm run check` | Adds type checking, isolated installs, React 18 and 19, Vite and Next.js |
| `npm run test:size` | Measures gzipped site assets and individual component imports. Included in `npm run check`. |
| `npm run test:browsers` | Runs browser, API table, starter and accessibility checks after the build. Install browsers with `npx playwright install chromium firefox webkit` first. |
| `npm run test:locales -- webkit` | Tests localization, keyboard controls and seven widths on WebKit. Substitute chromium or firefox to switch engines. |
| `npm run release:check` | Checks the local source inventory, versions, archives and checksums |

See the [test coverage and bundle sizes](docs/quality.md). Keep the entire `assets/` directory when deploying. The site requests source files when visitors open Code.

The full checks need registry access or a populated npm cache. Open `build/ui/index.html` directly to view the offline docs. Serve the contents of `build/ui/site/` at the domain root. For a project subdirectory, build with `LIMI_BASE_PATH=/LimiUI npm run build` and mount the resulting site at `/LimiUI/`. The local `npm start` command detects the built path.

## Project

Components and tokens live in [src/components/ui](src/components/ui). See [ui](ui) for documentation, examples and starter projects, [scripts](scripts) for tooling and [tests/ui](tests/ui) for regression tests.

[Contributing](CONTRIBUTING.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Release checklist](RELEASING.md)

Released under [MIT](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for dependencies and map data. The sample avatar depicts a fictional person.
