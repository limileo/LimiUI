# LimiUI for React

[简体中文](README.md) · [Local guide](http://127.0.0.1:3101/guide?lang=en) · [Components](http://127.0.0.1:3101/components?lang=en) · [Blocks](http://127.0.0.1:3101/blocks?lang=en)

Browse [examples and API references](https://ui.limi.art/components/?lang=en) on the [LimiUI website](https://ui.limi.art/?lang=en). To preview locally, run `npm ci` followed by `npm run dev` from the LimiUI source root. For offline examples, open `build/ui/index.html` and select English.

## Install in an application

Use React 18.2 through 19 and an ESM bundler with CSS support. [Download the package](https://ui.limi.art/downloads/limiui-1.0.0.tgz) into your app root. Alternatively, run `npm run build` in the source root after installing dependencies and copy the archive from `build/ui/`. Run the install command in your app root.

```sh
npm install ./limiui-1.0.0.tgz
```

In Vite, load global CSS in the main entry. In the Next.js App Router, move CSS imports to the root layout and keep interactive controls inside a client component.

```tsx
'use client';

import 'limiui/styles.css';
import { useState } from 'react';
import { Button, DatePicker, LimiProvider } from 'limiui';

export default function Schedule() {
  const [date, setDate] = useState('');
  return (
    <LimiProvider locale="en-US">
      <section lang="en-US" style={{ display: 'grid', gap: 12 }}>
        <DatePicker aria-label="Publish date" value={date} onChange={setDate} />
        <Button disabled={!date} onClick={() => setDate('')}>Clear date</Button>
      </section>
    </LimiProvider>
  );
}
```

## Choose an entry point

| Import | What it contains |
| --- | --- |
| `limiui` | 89 components, `LimiProvider`, `useLimiLocale` and `buttonClassName` |
| `limiui/icons` | `Icon`, `FileIcon`, icon names and file type helpers |
| `limiui/blocks` | 10 importable blocks and the `useFileQueue` hook |
| `limiui/styles.css` | Base components, design tokens, icons and motion |
| `limiui/blocks.css` | Additional block styles, loaded after the base stylesheet |
| `limiui/tokens.css` | Standalone variables and corner geometry |
| `limiui/catalog.json` | 103 examples with public imports, descriptions and API data |
| `limiui/tokens.json` | Theme, typography, motion and semantic variables |

The four remaining [block examples](http://127.0.0.1:3101/blocks/chat?lang=en) cover chat, table filtering, validation and preferences. Copy the standalone code into your application. Open any component's Code tab to copy its imports and usage.

## Theme and language

Set `data-theme="dark"` on the document root for dark mode. Load overrides after the library, e.g. `--limi-radius-action` for buttons and `--limi-link` for links. Check focus, disabled controls, reduced motion and long labels at narrow widths.

Match `lang` to the closest provider. Use `zh-CN` (default) or `en-US`. The provider translates built-in labels and date formatting. Use `useLimiLocale().localize(zh, en)` for your own copy. Preserve user content and stable identifiers.

## Model integration

Start with [the chat workspace](http://127.0.0.1:3101/templates/chat?lang=en). The input component calls your submit handler. Your server handles authorization, file transfer, quotas and model requests. Run the standalone chat starter to test streaming and cancellation without credentials. See its README before connecting a provider.

## License

MIT. See the bundled LICENSE and THIRD_PARTY_NOTICES.md.
