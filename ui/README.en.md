# LimiUI for React

[简体中文](README.md) · [Quick start](https://ui.limi.art/guide/?lang=en) · [Components](https://ui.limi.art/components/?lang=en) · [Blocks](https://ui.limi.art/blocks/?lang=en)

Browse [examples and API references](https://ui.limi.art/components/?lang=en) on the [LimiUI website](https://ui.limi.art/?lang=en). To preview locally, run `npm ci` followed by `npm run dev` from the LimiUI source root. For offline examples, open `build/ui/index.html` and select English.

## Install in an application

Use React 18.2 through 19 and an ESM bundler with CSS support.

```sh
npm install limiui
```

### Create a project

Use Node.js 22.12 or later. Choose Vite or Next.js, a template and a language. Project rules are opt-in.

```sh
npx create-limiui@latest
```

<details>
<summary>Optional archive installation</summary>

Place a previously built archive in the app root. For offline use, install or cache React and other dependencies in advance.

```sh
npm install ./limiui-1.0.1.tgz
```

</details>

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

The four remaining [block examples](https://ui.limi.art/blocks/chat/?lang=en) cover chat, table filtering, validation and preferences. Copy the standalone code into your application. Open any component's Code tab to copy its imports and usage.

## Theme and language

Set `data-theme="dark"` on the document root for dark mode. Load overrides after the library, e.g. `--limi-radius-action` for buttons and `--limi-link` for links. Check focus, disabled controls, reduced motion and long labels at narrow widths.

Match `lang` to the closest provider. Use `zh-CN` (default) or `en-US`. The provider translates built-in labels and date formatting. Use `useLimiLocale().localize(zh, en)` for your own copy. Preserve user content and stable identifiers.

## Model integration

Start with [the chat workspace](https://ui.limi.art/templates/chat/?lang=en). The input component calls your submit handler. Your server handles authorization, file transfer, quotas and model requests. Run the standalone chat starter to test streaming and cancellation without credentials. See its README before connecting a provider.

In the [parallel tool example](https://ui.limi.art/components/tool-call/?lang=en), ending the text stream hides the `StreamingText` caret. Update each `ToolCall` by call ID and show its result as soon as it arrives. Keep `MessageList` busy while the other call runs. The demo ends with the last simulated result. If your app also generates a summary, wait for the turn to finish. Keep completed results on failure or cancellation and retry only the failed call.

## License

MIT. See the bundled LICENSE and THIRD_PARTY_NOTICES.md.
