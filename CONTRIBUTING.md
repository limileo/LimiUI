# 参与 LimiUI

## 提交问题

请附最小复现、浏览器和 React 版本，说明实际结果和预期结果。视觉问题请注明窗口宽度、深浅主题和是否开启减少动态效果。请先移除真实用户数据、访问凭据与私有文件。

## 开发组件

1. 使用 Node.js 22 或更高版本，在根目录执行 `npm ci` 和 `npm run dev`。
2. 在 [组件目录](src/components/ui) 实现组件，使用现有设计变量。公开 API 从 `index.ts`、`blocks.tsx` 或 `icons.tsx` 导出。基础组件只依赖 React 与库内模块。
3. 在 [示例目录](ui/examples) 添加可独立运行的示例，更新 [目录](ui/catalog.ts) 与 API 说明。新样式表需登记到 [构建脚本](scripts/build-ui.mjs)。
4. 为交互补充回归测试。检查键盘操作、快速反向操作、深浅主题、窄屏和减少动态效果。详见 [设计规范](ui/STYLE.md) 和 [动效规范](ui/MOTION.md)。
5. 执行 `npm run check`，在拉取请求中说明使用场景、变更、验证结果与兼容性。涉及视觉改动时请附前后截图。

首次运行浏览器测试时执行 `npx playwright install chromium firefox webkit`。在 `npm run check` 构建站点后执行 `npm run test:browsers`，覆盖中英文切换、示例缓存、键盘操作、窄屏排版和无障碍规则。详见[验证范围](docs/quality.md)。

请让示例只使用虚构数据。新增第三方素材时记录来源、版本和使用条件，同步更新 [第三方声明](THIRD_PARTY_NOTICES.md)。不要提交本地配置、构建产物或任何密钥。

默认提示、按钮和读屏文案请使用 `useLimiLocale()` 与[内置文案表](src/components/ui/messages.ts)。保留调用方传入的文字和占位参数。同步中英文目录、两份 README 和测试，语言切换后确认深层链接与键盘焦点。

## Contributing in English

Use Node.js 22 or newer. Run `npm ci` and `npm run dev` from the root. Keep components in `src/components/ui` independent of the documentation site. Include a standalone example and API notes. Localize built-in labels and accessible names, preserve caller content and update both catalogs.

Run `npm run check` to build and verify the site. Install browsers once with `npx playwright install chromium firefox webkit`, then run `npm run test:browsers` to check translations, keyboard controls, layouts and accessibility. Describe the change, compatibility and test results in the pull request. For visual changes, attach screenshots and check keyboard use, light and dark themes, reduced motion, narrow screens and both languages. Use fictional data and document any new third-party material.

[社区准则 · Code of conduct](CODE_OF_CONDUCT.md) · [安全报告 · Security](SECURITY.md)
