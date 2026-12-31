# Upgrade to 1.0.1

[Home](../README.md) · [简体中文](upgrade.md) · [Changelog](../CHANGELOG.md)

## From 1.0.0

Embedded `SidebarLayout` now clips the sidebar to the rounded frame. Check all four corners with the sidebar expanded and collapsed after updating the styles. The [parallel tool example](https://ui.limi.art/components/tool-call/?lang=en) shows how to update two calls independently after text streaming ends. Existing imports and props are unchanged.

## Install and verify

For upgrades from 0.20, 0.21 or 1.0.0, keep the previous application manifest and lockfile. Run these commands in the application root.

```sh
npm install limiui@1.0.1
npm ls limiui react react-dom
```

To keep using a local archive, run `npm ci` and `npm run build` in the new LimiUI source root. Copy `build/ui/limiui-1.0.1.tgz` to the application root and run these commands there instead.

```sh
npm install ./limiui-1.0.1.tgz
npm ls limiui react react-dom
```

Confirm the resolved versions, then run the application's type checks, tests and production build. Templates and source examples are copies in your project. Compare them with the upstream examples and merge local changes separately.

## Earlier versions

- From 0.19, keep `site/assets/` for on-demand examples. Check that Escape restores focus after interacting with menus and calendars.
- From 0.18 or earlier, Simplified Chinese remains the default. For English, set both `LimiProvider` and `lang` and separate copy from stable identifiers. See [localization](customization.en.md).
- To preserve list-style attachments, pass `attachmentLayout="list"` to `AIComposer`. The default tiles use the same upload queue.

## Verify and roll back

Check form submissions, loading buttons, keyboard focus, theme switching and narrow English layouts. For streams, test cancellation and retry. To roll back, restore the previous application manifest, lockfile, archive and any edited app code. Run `npm ci` in a clean copy and rebuild.

## Version policy

Check the changelog for dependency ranges, API changes and migration steps before upgrading. Consult maintainer release records for public availability.
