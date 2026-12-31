# 更新记录 · Changelog

## 1.0.1 · 侧栏圆角与并行工具示例 / Sidebar corners and parallel tools

- 修复嵌入式 `SidebarLayout` 的侧栏背景盖住左侧圆角的问题，展开和收起时均生效。
- [并行工具调用示例](https://ui.limi.art/components/tool-call/?lang=zh)在文字输出结束后继续显示执行进度。先返回的结果会一直保留，另一项可单独超时、重试或停止。

- Embedded `SidebarLayout` now keeps the left corners rounded with the sidebar open or collapsed.
- The [parallel tool example](https://ui.limi.art/components/tool-call/?lang=en) keeps progress visible after text streaming ends. The first result stays visible when the second call times out, retries or stops.

## 1.0.0 · 首个正式版 / First stable version

已在 [npm](https://www.npmjs.com/package/limiui/v/1.0.0) 发布。运行 `npm install limiui@1.0.0` 安装此版本，压缩包仍可用于离线安装。

Install this release from [npm](https://www.npmjs.com/package/limiui/v/1.0.0) with `npm install limiui@1.0.0`. The downloadable archive remains available for offline installation.

中英文 README 增加了组件交互动图、模板图库和按分类展开的源码索引。首页可直接进入应用模板库。从 0.21 升级时，组件导入路径和默认语言保持不变。详见[迁移指南](docs/upgrade.md)。

Both READMEs now include recorded demos, a template gallery and a component index with links to source. The homepage links directly to the template gallery. Component imports and the default language are unchanged from 0.21. See the [migration guide](docs/upgrade.en.md).

## 0.21.0 · 本地版本 / Local build

- 重写中英文仓库首页，提供[快速接入](docs/getting-started.md)、[组件选择](docs/patterns.md)、[主题和语言](docs/customization.md)、[模型接入](docs/model.md)、[常见问题](docs/faq.md)与[迁移说明](docs/upgrade.md)。
- 增加可独立构建的 Vite 和 Next.js App Router 示例。离线文档可切换框架，复制对应启动命令。
- 校验本地链接、双语指南结构、示例命令和压缩包版本。使用 React 18、19 验证 Markdown 中的 TSX 示例。组件公共入口和默认语言保持不变。

Updated the repository home and added [setup](docs/getting-started.en.md), [component patterns](docs/patterns.en.md), [themes and localization](docs/customization.en.md), [model integration](docs/model.en.md), [FAQ](docs/faq.en.md) and [migration](docs/upgrade.en.md). The Vite and Next.js projects double as build checks. Public imports and the default language remain unchanged.

## 0.20.0 · 本地版本 / Local build

- 修复 WebKit 中鼠标打开下拉菜单、切换日历月份后无法用 Esc 退出的问题。放大移除附件和切换模型的操作区，提高推荐标签的文字对比度。
- 修复对话、访谈研究、写作模板切换语言后仍显示旧示例的情况。保留用户修改的标题、草稿和笔记。
- 优化按需引入，官网按需获取示例源码和 SVG，延后渲染视口之外的模板。离线 HTML 仍可直接打开并查看源码。
- 增加跨浏览器、单组件体积、API 表、独立模板和无障碍检查。公开导入路径保持不变。

Improved WebKit focus handling, language switching and accessible controls. Added on-demand source loading, API table checks and bundle budgets.

## 0.19.0 · 本地版本 / Local build

- 新增 `LimiProvider` 和 `useLimiLocale`，支持简体中文、英文和局部文案覆盖。未使用 Provider 时延续中文默认值。
- 文档站新增语言切换与双语目录，支持静态子路径。预定官网为 `https://ui.limi.art`，尚未部署。
- 组件预览、组合模块及模板示例随站点切换语言。中英文分别使用对应的字阶与排版，增加窄屏和加载状态的浏览器回归检查。
- 增加双语项目说明、社区模板和本地发布检查。
- 现有项目可继续使用原来的组件导入方式。若启用英文，请同时提供应用自己的英文业务数据。

This development version adds localized built-in labels, bilingual previews and templates, language-specific typography, browser layout checks, subdirectory hosting and release checks. Existing imports and the default Chinese locale remain valid.

## 0.18.0 · 本地基线 / Local baseline

本地快照包含 89 个组件、14 个组合模块和 12 套页面模板。版本记录不代表已在 GitHub 或 npm 发布。
