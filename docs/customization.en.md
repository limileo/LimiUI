# Themes and localization

[Home](../README.en.md) · [简体中文](customization.md)

## Start with a working theme

Generate an example using the [setup guide](getting-started.en.md). Edit the button radius in [theme.css](examples/theme.css), select a date and submit. The date uses the link color. Toggle dark mode and check the contrast of labels, backgrounds and selections.

- Load your overrides last. Set `--limi-brand-600` for light theme links and override `--limi-link` under `:root[data-theme="dark"]` for dark mode. Selected items use `--limi-highlight` and `--limi-on-highlight`.
- `--limi-radius-action` controls buttons. Use `--limi-radius-control`, `--limi-radius-card` and `--limi-radius-table` for fields, cards and tables respectively. Components handle continuous corners.
- Set the `--limi-font-sans` stack on the root carrying `lang` so dependent font tokens resolve there. Use `font: var(--limi-font-body)` for language-specific line height.
- Change `document.documentElement.dataset.theme` between `dark` and `light`. Apply `--limi-page` and `--limi-fg` to your page background and text. Use `data-motion="reduced"` on a container to preview reduced motion.

See the [theme source](../src/components/ui/theme.css) for selectors. The package includes `limiui/tokens.json` with light defaults, dark overrides, semantic variables and language typography.

## Switch languages and preserve input

The [example](examples/Demo.jsx) keeps language state at the top and form state in a stable child. `LimiProvider` controls built-in copy and accessible names. `lang` selects typography and line height. Supply your own headings and options and preserve user text.

```tsx
import { DatePicker, LimiProvider, useLimiLocale, type LimiLocale } from 'limiui';

function Field() {
  const { localize } = useLimiLocale();
  return <DatePicker aria-label={localize('截止日期', 'Due date')} />;
}

export function DueDate({ locale }: { locale: LimiLocale }) {
  return (
    <section lang={locale}>
      <LimiProvider locale={locale}
        messages={locale === 'en-US' ? { '选择日期': 'Pick a deadline' } : undefined}>
        <Field />
      </LimiProvider>
    </section>
  );
}
```

The default is `zh-CN`. Switching to `en-US` overrides one placeholder. Use the Chinese source strings in the [message table](../src/components/ui/messages.ts) as keys, preserving parameters like `{0}`. A nested provider inherits its parent's locale when omitted. Supply any local dictionary explicitly.

## Verify

Use the same language during server rendering and initial hydration, then apply browser preferences. Using the locale as a form’s React key resets drafts on a language change. Check long buttons, loading indicators, popovers, validation errors and accessible names at 320px. Open the date picker by keyboard, change months and press Escape. Focus should return to the trigger.
