# 更新记录 · Changelog

## 0.20.0 · 本地候选 / Unreleased

- 修复 WebKit 中鼠标打开下拉菜单、切换日历月份后无法用 Esc 退出的问题。放大移除附件和切换模型的操作区，提高推荐标签的文字对比度。
- 修复对话、访谈研究、写作模板切换语言后仍显示旧示例的情况。保留用户修改的标题、草稿和笔记。
- 优化按需引入，官网按需获取示例源码和 SVG，延后渲染视口之外的模板。离线 HTML 仍可直接打开并查看源码。
- 增加跨浏览器、单组件体积、API 表、独立模板和无障碍检查。公开导入路径保持不变。

## 0.19.0 · 本地版本 / Local build

- 新增 `LimiProvider` 和 `useLimiLocale`，支持简体中文、英文和局部文案覆盖。未使用 Provider 时延续中文默认值。
- 文档站新增语言切换与双语目录，支持静态子路径。预定官网为 https://ui.limi.art ，尚未部署。
- 组件预览、组合模块及模板示例随站点切换语言。中英文分别使用对应的字阶与排版，增加窄屏和加载状态的浏览器回归检查。
- 增加双语项目说明、社区模板和本地发布检查。
- 现有项目可继续使用原来的组件导入方式。若启用英文，请同时提供应用自己的英文业务数据。

This development version adds localized built-in labels, bilingual previews and templates, language-specific typography, browser layout checks, subdirectory hosting and release checks. Existing imports and the default Chinese locale remain valid.

## 0.18.0 · 本地基线 / Local baseline

本地快照包含 89 个组件、14 个组合模块和 12 套页面模板。版本记录不代表已在 GitHub 或 npm 发布。
