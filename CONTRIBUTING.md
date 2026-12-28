# 参与 LimiUI · Contributing

[行为准则 · Code of conduct](CODE_OF_CONDUCT.md) · [安全反馈 · Security](SECURITY.md)

## 反馈问题

先[搜索已有问题](https://github.com/limileo/LimiUI/issues)，再选择合适的反馈入口。公开内容请使用虚构数据，移除凭据和真实用户信息。

- [报告缺陷](https://github.com/limileo/LimiUI/issues/new?template=bug.yml)　提供复现步骤、预期结果和实际表现，注明组件、版本、系统、浏览器、视口、语言、主题与减少动态效果设置。
- [建议功能](https://github.com/limileo/LimiUI/issues/new?template=feature.yml)　说明使用场景和现有方案的局限。
- [纠正文档](https://github.com/limileo/LimiUI/issues/new?template=docs.yml)　附上页面地址、具体步骤和改进建议。
- [私密报告漏洞](https://github.com/limileo/LimiUI/security/advisories/new)　请遵循[安全反馈说明](SECURITY.md)，避免公开披露技术细节。

## 开发与预览

使用 Node.js 22 或更高版本和 npm。在根目录运行 `npm ci` 和 `npm run dev`。编辑后执行 `npm run build`，刷新[本地文档](http://127.0.0.1:3101/)查看变化。新建分支，每次拉取请求聚焦一个问题。

| 修改内容 | 文件和验收 |
| --- | --- |
| 组件行为 | 在 [组件目录](src/components/ui) 实现。分别从 `index.ts`、`blocks.tsx` 或 `icons.tsx` 暴露公共接口。基础组件仅依赖 React 与库内模块 |
| 视觉与交互 | 使用[设计变量](src/components/ui/theme.css)，核对[设计规范](ui/STYLE.md)与[动效规范](ui/MOTION.md)。新样式登记到[构建脚本](scripts/build-ui.mjs) |
| 语言 | 内置提示、按钮及读屏名称使用 `useLimiLocale` 与[文案表](src/components/ui/messages.ts)。保留占位参数和用户内容 |
| 示例与 API | 在 [ui/examples](ui/examples) 添加可独立使用的示例。在 [catalog.ts](ui/catalog.ts) 注册稳定 ID，更新 [catalog-en.ts](ui/catalog-en.ts) 和对应 `*-docs.ts` 中的双语属性表 |
| 安装与迁移 | 同步两份 README 与 [docs](docs) 下成对的指南。变更公共接口时说明旧写法、替代用法和升级步骤 |
| 测试 | 在 [tests/ui](tests/ui) 添加回归用例。问题修复应覆盖原有复现步骤。新素材更新[第三方声明](THIRD_PARTY_NOTICES.md) |

例如修改日期选择器时，对照 [组件实现](src/components/ui/inputs/date-picker.tsx)、[使用示例](ui/examples/date-picker.tsx) 和 [属性说明](ui/core-docs.ts)。在两个语言下选择同一天，切换月份并用 Esc 退出。检查焦点、提交值、窄屏和禁用范围。

## 交付前验证

```sh
npm run check
npx playwright install chromium firefox webkit
npm run test:browsers
npm run release:check
```

首次运行或 Playwright 版本变更时安装浏览器。仅修改文档时，已有构建可先运行 `npm run test:guides`。涉及示例或组件包时重新执行完整检查。使用[拉取请求模板](.github/pull_request_template.md)写明改动、验证范围与未验证项。视觉变化附前后截图。勿提交构建产物、私有配置或密钥。

## Contributing in English

Search [existing issues](https://github.com/limileo/LimiUI/issues), then [report a bug](https://github.com/limileo/LimiUI/issues/new?template=bug.yml), [request a feature](https://github.com/limileo/LimiUI/issues/new?template=feature.yml) or [correct the docs](https://github.com/limileo/LimiUI/issues/new?template=docs.yml). Include a minimal example with fictional data, expected behavior, package and browser versions, language, viewport, theme and motion preferences. [Report vulnerabilities privately](https://github.com/limileo/LimiUI/security/advisories/new).

Use Node.js 22 or newer. Run `npm ci` and `npm run dev` at the project root. Rebuild with `npm run build` and refresh after edits. Work on a branch and keep each pull request focused.

- Keep public components independent of the docs. Export from the appropriate entry point, use design tokens and register new CSS in the build script.
- Add a standalone example and a stable catalog ID. Update `catalog-en.ts`, localized API rows, built-in messages and accessible names. Preserve placeholders, user data and focus when switching languages.
- Update both READMEs and matching guides. Document migrations for changed APIs. Record third-party assets and their terms. Add regression tests that exercise the original failure.
- Run the commands above. Install browsers on first use and after Playwright updates. With a current build, `npm run test:guides` checks written guides independently. Test keyboard use, rapid reversals, light and dark themes, narrow screens, both locales and reduced motion.
- Describe the change, verification, remaining gaps and compatibility. Include before and after screenshots for UI changes. Keep generated output, private data and credentials out of commits.
