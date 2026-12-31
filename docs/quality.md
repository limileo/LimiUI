# LimiUI 1.0.1 本地验证 · Quality checks

## 复现检查

使用 Node.js 22.12 或更高版本和项目锁文件。从独立源码目录运行以下命令。浏览器与消费端测试首次运行需要下载依赖。

```sh
npm ci
npm run check
npx playwright install chromium firefox webkit
npm run test:browsers
npm run test:cli
npm run release:check
```

| 入口 | 检查范围 |
| --- | --- |
| `npm run check` | 类型、组件行为、分发文件、5 个独立工程、React 18 和 19 的 103 个示例、20 段 Markdown TSX 和配套看板的类型检查、生成 Vite 和 Next.js 工程并构建、指南检查与体积预算 |
| `npm run test:ai` | 先构建，再用 MCP 客户端通过标准输入输出读取 103 份示例，对照实际导出、类型声明和 Markdown，验证 Agent Skill 按应用安装版本查询 |
| `npm run test:guides` | 检查仓库相对链接、Markdown 锚点、本机文档路由、Issue 表单路径和压缩包文件名。比对中英文首页及七组指南的标题层级、链接目标、命令和示例。首页示例可使用不同语言的文案。第三方网址和独立服务端口不在此检查内 |
| `npm run test:locales -- webkit` | 可将引擎替换为 chromium 或 firefox。验证 89 个预览、中英文切换、下拉与日历焦点、弹窗、用户输入、按钮加载和 320 至 1680px 的七个宽度 |
| `npm run test:docs` | Chromium 检查 89 个详情页的 480 行 API、属性顺序、空值、英文残留中文与横向溢出。英文 320px，中文 390px。断网读取示例源码，验证双语接入指南在 320px 下的框架切换及命令显示 |
| `npm run test:starters` | Chromium 打开 12 个独立模板，沿用同一浏览器存储往返切换语言。另验证对话、访谈、写作的用户编辑保留 |
| `npm run test:accessibility` | Chromium 使用 axe-core 检查 23 个页面的中英文和深浅主题组合，另查移动组件页。包含 GitHub 与 npm 入口、触控移除附件、语言按钮悬停反向、减少动态效果、代码加载重试和 SVG 下载 |
| `npm run test:playground` | Chromium 运行全部 103 个示例。Chromium、Firefox、WebKit 检查按需加载、隔离预览、编辑、报错恢复、草稿、复制、主题和窄屏排版 |
| `npm run test:cli` | 从打包的 create-limiui 生成 Vite 和 Next.js 的三种模板，安装 npm 依赖、检查类型、构建并启动，在 Chromium 验证交互和中英文窄屏布局 |
| `npm run release:check` | 核对版本、清单、资源路径、示例源码、插画和下载校验值。追加 `-- --archive` 可生成独立源码包 |

## 体积基线 · Bundle sizes

下表单位为字节。使用 esbuild 压缩，组件单独从构建产物的 ESM 入口引入，React 与 React DOM 作为外部依赖，样式另计。gzip 使用 Node.js 默认参数。实测网络传输量取决于托管端压缩与浏览器缓存。

| 文件或单独引入的组件 | 0.19 gzip | 0.20 gzip | 0.21 gzip | 1.0.1 gzip | 1.0.1 预算 |
| --- | ---: | ---: | ---: | ---: | ---: |
| site.js | 541,931 | 393,303 | 404,725 | 411,873 | 425,000 |
| site.css | 53,548 | 53,574 | 53,601 | 54,914 | 60,000 |
| play-editor.js | — | — | — | 141,786 | 160,000 |
| play-frame.html | — | — | — | 269,172 | 300,000 |
| Button | 28,384 | 1,166 | 1,166 | 1,166 | 2,000 |
| DatePicker | 28,385 | 15,885 | 15,933 | 15,933 | 18,000 |
| LineChart | 31,923 | 11,238 | 11,238 | 11,238 | 13,000 |
| Icon | 5,586 | 4,803 | 4,803 | 4,803 | 6,000 |
| AIComposer | 40,696 | 30,548 | 30,653 | 30,653 | 35,000 |

官网进入在线编辑器后才加载编辑和预览资源。打开源码时请求对应文件，下载插画时读取独立 SVG。首页接近模板区才挂载预览。部署时完整保留 `site/assets/`。单文件离线页面内嵌源码、插画和压缩包，单独控制其分发。

## 人工复核

- 在真实 iOS 和 Android 设备检查触摸、软键盘、缩放和横屏。Playwright WebKit 与触摸模拟无法覆盖全部设备差异。
- 用 VoiceOver 或 NVDA 复核焦点顺序、读屏名称、日历导航、流式输出与错误提示。axe 自动检查覆盖有限，无法单独证明 WCAG 合规。
- 对照实际接口复核英文术语、示例语义与长文排版。文本和几何检查只能发现部分问题。
- 上线前复核素材、提交历史、维护渠道与域名访问。[发布检查](../RELEASING.md)列出外部操作。

## English

Run the commands above from a clean source directory. `test:guides` checks repository links, local routes, issue template paths, archive names and bilingual guide structure without contacting third parties. Consumer tests type-check the TSX samples and dashboard against React 18 and 19 and build the same Vite and Next.js projects that users generate. `test:browsers` covers localization in three engines, then checks API tables, starter templates and accessibility in Chromium. After the build, `test:ai` checks the MCP server over stdio, the portable skill and generated Markdown against the catalog. The browser suite includes `test:playground`, which renders every example in Chromium and exercises the editor in all three engines. The table reports gzip bytes for production assets and isolated ESM imports with React and CSS excluded from component measurements. Keep all files under `site/assets/` when deploying.

Manual checks still include screen readers, physical mobile devices, translation quality and production hosting. Automated results alone cannot establish WCAG conformance.
