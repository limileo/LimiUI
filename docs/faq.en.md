# Frequently asked questions

[Home](../README.md) · [简体中文](faq.md)

## Where can I find examples and API references?

Open the [component gallery](https://ui.limi.art/components/?lang=en), select a component for its API table, then open Code. To preview locally, run `npm ci` and `npm run dev` at the LimiUI root. You can also open `build/ui/index.html` directly after a build. Serve `build/ui/site/` over HTTP.

## Why can’t npm find the archive?

To switch to npm, run `npm install limiui@1.0.0` in the app and commit the updated manifest and lockfile. Only if keeping an archive, run `npm run build` at the LimiUI root. Copy `limiui-1.0.0.tgz` from `build/ui/` to the application root and follow the [installation steps](getting-started.en.md). Check the working directory, filename and lockfile’s `file:` path. Provide the same file in CI.

## Why does the generator report an existing directory?

It protects existing files. Choose a new directory or run `npm install` and `npm run dev` inside the previous one. To change the preview port after building, use `PORT=3102 npm start` on macOS or Linux and adjust the port in local links.

## Why are styles or theme colors missing?

Import `limiui/styles.css` at the app entry. Load `limiui/blocks.css` afterwards for blocks. Inspect global reset styles and the nearest `data-theme`. Check your page background, foreground and variable overrides against the [theme guide](customization.en.md).

## Why do copied imports or Next.js client components fail?

Choose standalone code with `limiui`, `limiui/icons` and `limiui/blocks`. Put `'use client'` at the top of the interactive component and define callbacks on the client. If Vite ignores the directive, check the exit code and generated assets. Copy the four source examples into your app.

## Why are some labels untranslated, or drafts lost on a language change?

Update `LimiProvider.locale` and `lang` together. Check application options, placeholders and custom `messages`. Read the current language inside the component. Use stable IDs as keys. Preserve file names and user input.

## Why doesn’t the composer call a model?

`AIComposer` submits text through `onSubmit`. The release planner only updates a preview. For generated responses, follow the [model guide](model.en.md) to run the server-backed starter. Keep credentials out of browser code.

## How do I report a problem?

Include versions, a minimal reproduction, browser, language, theme, viewport and expected behavior. Use the [bug template](../.github/ISSUE_TEMPLATE/bug.yml). Follow the [private reporting process](../SECURITY.md) for security issues.
