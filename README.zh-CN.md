<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/cover-dark-zh.png">
    <img src="docs/assets/cover-light-zh.png" width="100%" alt="LimiUI — 为现代数字产品打造的极简 React 组件库">
  </picture>
</h1>

<p align="center">
  <a href="README.md">English</a> · <strong>简体中文</strong>　<a href="#start">快速开始</a>　<a href="#templates">应用模板</a>　<a href="#components">组件索引</a>　<a href="ui/README.md">组件手册</a>　<a href="CONTRIBUTING.md">参与贡献</a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/limiui"><img alt="npm 最新版本" src="https://img.shields.io/npm/v/limiui?logo=npm&amp;color=cb3837"></a>
  <a href="https://www.npmjs.com/package/limiui?activeTab=versions"><img alt="查看 npm 下载统计" src="https://img.shields.io/badge/downloads-npm-7252d3"></a>
  <a href="https://github.com/limileo/LimiUI/actions/workflows/ci.yml?query=branch%3Amain"><img alt="主分支持续集成状态" src="https://img.shields.io/github/actions/workflow/status/limileo/LimiUI/ci.yml?branch=main&amp;label=CI"></a>
  <a href="ui/package.json"><img alt="React 18.2–19" src="https://img.shields.io/badge/React-18.2%E2%80%9319-087EA4?logo=react&amp;logoColor=61DAFB"></a>
  <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-469527"></a>
  <a href="https://ui.limi.art/?lang=zh"><img alt="官网文档 · ui.limi.art" src="https://img.shields.io/badge/docs-ui.limi.art-7050d4"></a>
  <a href="https://x.com/limi_lab"><img alt="X @limi_lab" src="https://img.shields.io/badge/X-limi__lab-121212?logo=x&amp;logoColor=white"></a>
</p>

LimiUI 提供 **89 个组件**、**10 个可导入模块**、**4 个源码示例**和 **12 套应用模板**。你可以只引入一个日期选择器，也可以直接改造完整的对话工作台、数据看板或产品主页。

**使用 AI 编程工具？** [接入 MCP 服务](docs/coding-assistants.md)、[使用 Agent Skill](skills/limiui/SKILL.md)，或把 [llms.txt](https://ui.limi.art/llms.txt) 发给助手。

## 组件实录

下方动图录自 LimiUI 的 React 示例。点击图片或组件名查看源码。

<table>
<tr>
<td width="50%" valign="top">
<a href="ui/examples/composer-attachments.tsx">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/previews/composer-attachments-zh-still.webp">
    <img src="docs/assets/previews/composer-attachments-zh.webp" width="100%" alt="对话附件">
  </picture>
</a>
<br>
<a href="ui/examples/composer-attachments.tsx"><strong>对话附件</strong></a><br>
文件依次上传，每张卡片单独显示进度。
</td>
<td width="50%" valign="top">
<a href="ui/examples/reasoning-picker.tsx">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/previews/reasoning-picker-zh-still.webp">
    <img src="docs/assets/previews/reasoning-picker-zh.webp" width="100%" alt="推理强度">
  </picture>
</a>
<br>
<a href="ui/examples/reasoning-picker.tsx"><strong>推理强度</strong></a><br>
拖动滑块切换四档强度，粒子和底色随之变化。
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="ui/examples/line-chart.tsx">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/previews/line-chart-zh-still.webp">
    <img src="docs/assets/previews/line-chart-zh.webp" width="100%" alt="折线图">
  </picture>
</a>
<br>
<a href="ui/examples/line-chart.tsx"><strong>折线图</strong></a><br>
移动指针查看当天的新增和激活人数。
</td>
<td width="50%" valign="top">
<a href="ui/examples/donut-chart.tsx">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/previews/donut-chart-zh-still.webp">
    <img src="docs/assets/previews/donut-chart-zh.webp" width="100%" alt="环形图">
  </picture>
</a>
<br>
<a href="ui/examples/donut-chart.tsx"><strong>环形图</strong></a><br>
悬停图例，查看各类请求的占比。
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="ui/examples/switch.tsx">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/previews/switch-zh-still.webp">
    <img src="docs/assets/previews/switch-zh.webp" width="100%" alt="偏好设置">
  </picture>
</a>
<br>
<a href="ui/examples/switch.tsx"><strong>偏好开关</strong></a><br>
分别控制流式输出、联网搜索和深度思考。
</td>
<td width="50%" valign="top">
<a href="ui/examples/dot-globe.tsx">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/previews/dot-globe-still.webp">
    <img src="docs/assets/previews/dot-globe.webp" width="100%" alt="点阵地球">
  </picture>
</a>
<br>
<a href="ui/examples/dot-globe.tsx"><strong>点阵地球</strong></a><br>
旋转地球，观察不同地区的节点和连线。
</td>
</tr>
</table>

## 用这些组件搭建工作台

在 Limi Studio 打开「全球节点看板」，点击城市定位节点，再切到「代码」查看生成的 TSX。项目列表、对话和预览可以独立操作，演示数据在本地运行。

[![Limi Studio 的项目列表、开发对话和全球节点预览](docs/assets/studio-zh.png)](ui/home-studio.tsx)

[工作台源码](ui/home-studio.tsx) · [智能输入](ui/blocks/composer.tsx) · [工具授权](ui/examples/tool-approval.tsx) · [并行工具调用](https://ui.limi.art/components/tool-call/?lang=zh) · [节点预览](ui/playground/network.tsx) · [接入真实模型](docs/model.md)

<a name="start"></a>

## 快速开始

先在[在线编辑器](https://ui.limi.art/playground/?lang=zh)里试试组件。修改 TSX 后就能看到效果，满意后把代码复制到项目里。

### 在已有 React 应用里使用

在 React 18.2 至 19 的项目中，从 [npm 安装 LimiUI](https://www.npmjs.com/package/limiui)，然后在应用入口引入一次 `limiui/styles.css`。

```sh
npm install limiui
```

这个例子会在选定发布日期后启用清空按钮。应用需要支持 ESM 和 CSS 导入。

```tsx
'use client';

import 'limiui/styles.css';
import { useState } from 'react';
import { Button, DatePicker, LimiProvider } from 'limiui';

export default function Schedule() {
  const [date, setDate] = useState('');
  return (
    <LimiProvider locale="zh-CN">
      <section lang="zh-CN" style={{ display: 'grid', gap: 12 }}>
        <DatePicker aria-label="发布日期" value={date} onChange={setDate} />
        <Button disabled={!date} onClick={() => setDate('')}>清空日期</Button>
      </section>
    </LimiProvider>
  );
}
```

### 新建项目

使用 Node.js 22.12 或更高版本。在父目录运行 [create-limiui](packages/create-limiui/README.md)，按提示选择 Vite 或 Next.js、空白项目、AI 工作台或数据看板。可以选择简体中文或英文，并按需生成 Codex、Cursor、Claude Code 项目规则。

```sh
npx create-limiui@latest
```

也可以直接创建中文看板。命令会新建目录并从 npm 安装依赖，已有目录会保留。

```sh
npx create-limiui@latest my-app --framework vite --template dashboard --lang zh --yes --install
cd my-app
npm run dev
```

[接入指南与可选离线安装](docs/getting-started.md) · [常见问题](docs/faq.md)

### 本地预览文档

使用 Node.js 22 或更高版本和 npm。已有源码时，在项目根目录执行最后两行即可。预览无需账号或模型密钥。

```sh
git clone https://github.com/limileo/LimiUI.git
cd LimiUI
npm ci
npm run dev
```

打开 [本地文档](http://127.0.0.1:3101/?lang=zh)，按 ⌘ K 或 Ctrl K 搜索 `DatePicker`。进入「代码 → 独立安装」可复制适用于自己项目的示例。构建后也可以直接打开 `build/ui/index.html` 离线浏览。

<a name="templates"></a>

## 12 套应用模板

点击截图查看大图，点击标题打开对应源码。三个看板共用同一套布局，通过[数据配置](ui/apps/dashboard/data.ts)切换指标。

<table>
<tr>
<td width="33%" valign="top">
<a href="docs/assets/templates/gateway-zh.webp"><img src="docs/assets/templates/gateway-zh.webp" width="100%" alt="AI 网关主页"></a>
<br>
<a href="ui/apps/sites/gateway.tsx"><strong>AI 网关主页</strong></a>
</td>
<td width="33%" valign="top">
<a href="docs/assets/templates/usage-zh.webp"><img src="docs/assets/templates/usage-zh.webp" width="100%" alt="模型用量看板"></a>
<br>
<a href="ui/apps/dashboard/dashboard.tsx"><strong>模型用量看板</strong></a>
</td>
<td width="33%" valign="top">
<a href="docs/assets/templates/vault-zh.webp"><img src="docs/assets/templates/vault-zh.webp" width="100%" alt="企业私有部署"></a>
<br>
<a href="ui/apps/sites/vault.tsx"><strong>企业私有部署</strong></a>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="docs/assets/templates/chat-zh.webp"><img src="docs/assets/templates/chat-zh.webp" width="100%" alt="对话助手"></a>
<br>
<a href="ui/apps/chat.tsx"><strong>对话助手</strong></a>
</td>
<td width="33%" valign="top">
<a href="docs/assets/templates/writing-zh.webp"><img src="docs/assets/templates/writing-zh.webp" width="100%" alt="写作工作台"></a>
<br>
<a href="ui/apps/workflow/writing.tsx"><strong>写作工作台</strong></a>
</td>
<td width="33%" valign="top">
<a href="docs/assets/templates/research-zh.webp"><img src="docs/assets/templates/research-zh.webp" width="100%" alt="访谈研究"></a>
<br>
<a href="ui/apps/interviews.tsx"><strong>访谈研究</strong></a>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="docs/assets/templates/agent-zh.webp"><img src="docs/assets/templates/agent-zh.webp" width="100%" alt="智能体工作台"></a>
<br>
<a href="ui/apps/workflow/agent.tsx"><strong>智能体工作台</strong></a>
</td>
<td width="33%" valign="top">
<a href="docs/assets/templates/analytics-zh.webp"><img src="docs/assets/templates/analytics-zh.webp" width="100%" alt="智能分析"></a>
<br>
<a href="ui/apps/workflow/analytics.tsx"><strong>智能分析</strong></a>
</td>
<td width="33%" valign="top">
<a href="docs/assets/templates/notes-zh.webp"><img src="docs/assets/templates/notes-zh.webp" width="100%" alt="会议纪要主页"></a>
<br>
<a href="ui/apps/sites/notes.tsx"><strong>会议纪要主页</strong></a>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="docs/assets/templates/growth-zh.webp"><img src="docs/assets/templates/growth-zh.webp" width="100%" alt="增长转化看板"></a>
<br>
<a href="ui/apps/dashboard/dashboard.tsx"><strong>增长转化看板</strong></a>
</td>
<td width="33%" valign="top">
<a href="docs/assets/templates/revenue-zh.webp"><img src="docs/assets/templates/revenue-zh.webp" width="100%" alt="订阅收入看板"></a>
<br>
<a href="ui/apps/dashboard/dashboard.tsx"><strong>订阅收入看板</strong></a>
</td>
<td width="33%" valign="top">
<a href="docs/assets/templates/build-zh.webp"><img src="docs/assets/templates/build-zh.webp" width="100%" alt="开发者日着陆页"></a>
<br>
<a href="ui/apps/sites/build-day.tsx"><strong>开发者日着陆页</strong></a>
</td>
</tr>
</table>

启动本地文档后，在[模板库](http://127.0.0.1:3101/templates?lang=zh)试用完整页面。`build/ui/` 下的五个独立工程覆盖全部模板。

工程说明 · [对话与研究](ui/apps/README.md) · [AI 工作流](ui/apps/workflow/README.md) · [数据看板](ui/apps/dashboard/README.md) · [产品主页与着陆页](ui/apps/sites/README.md)

<a name="components"></a>

## 组件索引

从 `limiui` 引入组件，从 `limiui/icons` 引入图标。下方链接打开仓库示例，示例中的 `@/components/ui` 是内部路径。自己的项目请使用[组件手册](ui/README.md)里的包入口。

<details>
<summary><strong>按分类浏览 89 个组件的源码示例</strong></summary>

### 通用 (3)

[Button](ui/examples/button.tsx) · [Toolbar](ui/examples/toolbar.tsx) · [Separator](ui/examples/separator.tsx)

### 导航 (6)

[SidebarLayout](ui/examples/sidebar-layout.tsx) · [Breadcrumb](ui/examples/breadcrumb.tsx) · [Tabs](ui/examples/tabs.tsx) · [SegmentedControl](ui/examples/segmented-control.tsx) · [Steps](ui/examples/steps.tsx) · [Pagination](ui/examples/pagination.tsx)

### 表单 (12)

[Input](ui/examples/input.tsx) · [InputGroup](ui/examples/input-group.tsx) · [Textarea](ui/examples/textarea.tsx) · [SearchField](ui/examples/search-field.tsx) · [PasswordInput](ui/examples/password-input.tsx) · [TagInput](ui/examples/tag-input.tsx) · [Select](ui/examples/select.tsx) · [DatePicker](ui/examples/date-picker.tsx) · [Checkbox](ui/examples/checkbox.tsx) · [RadioGroup](ui/examples/radio-group.tsx) · [Switch](ui/examples/switch.tsx) · [Slider](ui/examples/slider.tsx)

### 数据展示 (9)

[Avatar](ui/examples/avatar.tsx) · [Badge](ui/examples/badge.tsx) · [Card](ui/examples/card.tsx) · [Metric](ui/examples/metric.tsx) · [Table](ui/examples/table.tsx) · [Accordion](ui/examples/accordion.tsx) · [Tooltip](ui/examples/tooltip.tsx) · [Empty](ui/examples/empty.tsx) · [Illustration](ui/examples/illustration.tsx)

### 反馈 (7)

[Alert](ui/examples/alert.tsx) · [Dialog](ui/examples/dialog.tsx) · [Drawer](ui/examples/drawer.tsx) · [Progress](ui/examples/progress.tsx) · [Skeleton](ui/examples/skeleton.tsx) · [Spinner](ui/examples/spinner.tsx) · [Toast](ui/examples/toast.tsx)

### AI 对话 (37)

[Thinking](ui/examples/thinking.tsx) · [ThoughtChain](ui/examples/thought-chain.tsx) · [ToolCall](ui/examples/tool-call.tsx) · [ToolApproval](ui/examples/tool-approval.tsx) · [StreamingText](ui/examples/streaming-text.tsx) · [Markdown](ui/examples/markdown.tsx) · [CodeBlock](ui/examples/code-block.tsx) · [Sources](ui/examples/sources.tsx) · [Citation](ui/examples/citation.tsx) · [Artifact](ui/examples/artifact.tsx) · [Welcome](ui/examples/welcome.tsx) · [AgentPlan](ui/examples/agent-plan.tsx) · [InlineEdit](ui/examples/inline-edit.tsx) · [DiffView](ui/examples/diff-view.tsx) · [VoiceInput](ui/examples/voice-input.tsx) · [InsightCard](ui/examples/insight-card.tsx) · [MemoryChips](ui/examples/memory-chips.tsx) · [QuotaBanner](ui/examples/quota-banner.tsx) · [SuggestionBanner](ui/examples/suggestion-banner.tsx) · [Prompts](ui/examples/prompts.tsx) · [Conversations](ui/examples/conversations.tsx) · [MessageList](ui/examples/message-list.tsx) · [Bubble](ui/examples/bubble.tsx) · [MessageQuote](ui/examples/message-quote.tsx) · [MessageActions](ui/examples/message-actions.tsx) · [Feedback](ui/examples/feedback.tsx) · [MessageBranch](ui/examples/message-branch.tsx) · [Suggestion](ui/examples/suggestion.tsx) · [Sender](ui/examples/sender.tsx) · [ComposerWorkspace](ui/examples/composer-workspace.tsx) · [ComposerAttachments](ui/examples/composer-attachments.tsx) · [ModelPicker](ui/examples/model-picker.tsx) · [PermissionPicker](ui/examples/permission-picker.tsx) · [ReasoningPicker](ui/examples/reasoning-picker.tsx) · [ContextUsage](ui/examples/context-usage.tsx) · [Attachments](ui/examples/attachments.tsx) · [FileCard](ui/examples/file-card.tsx)

### 数据可视化 (11)

[LineChart](ui/examples/line-chart.tsx) · [AreaChart](ui/examples/area-chart.tsx) · [BarChart](ui/examples/bar-chart.tsx) · [DonutChart](ui/examples/donut-chart.tsx) · [RankChart](ui/examples/rank-chart.tsx) · [FunnelChart](ui/examples/funnel-chart.tsx) · [Heatmap](ui/examples/heatmap.tsx) · [ActivityCalendar](ui/examples/activity-calendar.tsx) · [RadarChart](ui/examples/radar-chart.tsx) · [ScatterChart](ui/examples/scatter-chart.tsx) · [Sparkline](ui/examples/sparkline.tsx)

### 科技动效 (4)

[DotGlobe](ui/examples/dot-globe.tsx) · [ParticleWave](ui/examples/particle-wave.tsx) · [OrbitCore](ui/examples/orbit-core.tsx) · [BeamFlow](ui/examples/beam-flow.tsx)

</details>

### 10 个可导入模块

从 `limiui/blocks` 导入模块，在 `limiui/styles.css` 之后引入 `limiui/blocks.css`。

| 场景 | 模块示例 |
| --- | --- |
| 输入与上传 | [AIComposer](ui/blocks/composer.tsx) · [FileQueue](ui/blocks/queue.tsx) |
| 执行与检索 | [AgentProgress](ui/blocks/progress.tsx) · [WebSearch](ui/blocks/search.tsx) · [SourceViewer](ui/blocks/references.tsx) |
| 编辑与对比 | [ArtifactWorkspace](ui/blocks/versions.tsx) · [ModelCompare](ui/blocks/compare.tsx) |
| 配置与用量 | [AgentBuilder](ui/blocks/builder.tsx) · [TrendChart](ui/blocks/trend.tsx) · [UsageDashboard](ui/blocks/usage.tsx) |

### 4 个源码示例

参考以下示例组合控件，复制到自己的项目时记得替换内部导入路径。

[对话助手](ui/examples/chat.tsx) · [筛选表格](ui/examples/filters.tsx) · [表单校验](ui/examples/fields.tsx) · [偏好设置](ui/examples/toggles.tsx)

## 设计与开发指南

| 目标 | 参考资料 |
| --- | --- |
| 选择合适的组件 | [界面模式与无障碍](docs/patterns.md) · [首页预览](docs/assets/limiui-zh.png) |
| 调整外观与语言 | [设计规范](ui/STYLE.md) · [动效规范](ui/MOTION.md) · [主题与中英文切换](docs/customization.md) |
| 使用设计资源 | [图标库](src/components/ui/icons.tsx) · [场景插画](ui/ILLUSTRATIONS.md) · [设计变量](src/components/ui/theme.css) |
| 接入模型服务 | [流式消息、停止与单次授权](docs/model.md) · [服务端示例](ui/apps/server.mjs) |
| 升级已有项目 | [迁移指南](docs/upgrade.md) · [更新记录](CHANGELOG.md) |

## 参与贡献

[搜索已有问题](https://github.com/limileo/LimiUI/issues) · [反馈缺陷](https://github.com/limileo/LimiUI/issues/new?template=bug.yml) · [建议功能](https://github.com/limileo/LimiUI/issues/new?template=feature.yml) · [纠正文档](https://github.com/limileo/LimiUI/issues/new?template=docs.yml) · [私密报告漏洞](https://github.com/limileo/LimiUI/security/advisories/new)

欢迎提交可复现的问题、使用场景和代码改进。提交前请阅读[贡献指南](CONTRIBUTING.md)与[行为准则](CODE_OF_CONDUCT.md)。涉及安全问题，请按[私密反馈流程](SECURITY.md)联系维护者。

在仓库根目录运行 `npm run check`，检查类型、示例、文档、工程构建和体积。[浏览器验证](docs/quality.md) · [发布检查](RELEASING.md) · [路线图](ROADMAP.md)

LimiUI 采用 [MIT 许可](LICENSE)。地理数据和随附依赖的许可信息见[第三方声明](THIRD_PARTY_NOTICES.md)。
