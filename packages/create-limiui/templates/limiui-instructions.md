## LimiUI

- Check the installed version and package exports before writing code. Look up component names, props and examples in `limiui/catalog.json`. Follow the installed TypeScript declarations when examples differ.
- Use named exports from `limiui` for components, `limiui/icons` for icons and `limiui/blocks` for blocks. Copy and adapt catalog entries of kind `recipe` locally. Never import internal repository paths.
- Load `limiui/styles.css` once at the app entry. For blocks also load `limiui/blocks.css` after it. Keep interactive Next.js App Router components inside a client boundary.
- Match the host's theme, spacing and motion tokens. Keep `lang` and `LimiProvider` in sync. Localize authored labels, preserve user input and avoid remounting controls on language changes.
- Use fictional data in examples. Derive chart and summary values from the same selection. Handle empty data separately from zero.
- Run the host project's type check and build. Check keyboard operation, narrow screens, long labels, dark mode and reduced motion. Report what you tested and what remains unverified.
