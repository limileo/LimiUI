# LimiUI 路线图 · Roadmap

[官网文档](https://ui.limi.art/guide/?lang=zh) · [npm](https://www.npmjs.com/package/limiui) · [更新记录](CHANGELOG.md) · [CI](https://github.com/limileo/LimiUI/actions/workflows/ci.yml)

## 1.0.1 已发布 · Available now

在[在线编辑器](https://ui.limi.art/playground/?lang=zh)中修改示例并预览，或通过 `npm install limiui` 安装。可以先试[一个组件](docs/getting-started.md)，也可以让 [AI 编程工具](docs/coding-assistants.md)用本地组件目录搭建看板。用 `npx create-limiui@latest` 新建 Vite 或 Next.js 项目。离线包可选。

Edit examples in the [Playground](https://ui.limi.art/playground/?lang=en) or install with `npm install limiui`. Try [one component](docs/getting-started.en.md) or [build a dashboard with a coding assistant](docs/coding-assistants.en.md). Run `npx create-limiui@latest` to start a Vite or Next.js app. Offline packages are optional.

在 [AI 编程工具指南](docs/coding-assistants.md)中接入 MCP、Agent Skill 或 Markdown 参考文档。Connect MCP, the Agent Skill or Markdown references with the [coding assistant guide](docs/coding-assistants.en.md).

## 当前重点 · In focus

- **接入体验**　跟进从安装到首次渲染的反馈。优先修复导入、样式和服务端渲染问题，把可复现的案例加到测试中。
- **交互与无障碍**　在真实设备和读屏工具上复核中英文的长文本、弹层焦点和键盘操作。已覆盖的自动检查见[验证范围](docs/quality.md)。
- **文档一致性**　用 React 18 和 19 编译指南示例，核对公开包的类型、组件目录与 AI 工具生成的代码。

Focus on first-render issues, imports, styling and server rendering. Review localized layouts, focus and keyboard behavior on physical devices with screen readers. Check guide examples against React 18 and 19 and compare generated code with the published types and catalog. See [test coverage](docs/quality.md).

## 1.1 候选方向 · Under consideration

按实际使用反馈确定范围，暂未排期。These ideas have no scheduled release date.

| 方向 · Area | 预期体验 · Goal |
| --- | --- |
| 文档检索 · Discovery | 分享组件链接时保留语言和页面信息，方便搜索和预览。Preserve locale and page identity in search results and link previews. |

[反馈缺陷 · Bug](https://github.com/limileo/LimiUI/issues/new?template=bug.yml) · [建议功能 · Feature](https://github.com/limileo/LimiUI/issues/new?template=feature.yml) · [修正文档 · Docs](https://github.com/limileo/LimiUI/issues/new?template=docs.yml)
