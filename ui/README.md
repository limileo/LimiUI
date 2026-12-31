# LimiUI 组件库

**LimiUI — 为现代数字产品打造的极简 React 组件库。**

LimiUI 提供 89 个 React 组件、14 个组合模块（10 个可直接引入，4 个提供完整示例源码），覆盖基础控件、表单、导航、数据可视化、科技动效和 AI 对话。组件包 `limiui` 包含 TypeScript 声明、深浅主题、设计变量和 SVG 插画，支持 ESM，运行时只依赖 React 18.2 至 19。

[English](README.en.md) · [设计规范](STYLE.md) · [动效规范](MOTION.md) · [插画库](ILLUSTRATIONS.md)

在 [LimiUI 官网](https://ui.limi.art/?lang=zh) 浏览[组件示例](https://ui.limi.art/components/?lang=zh)和 API。要在本地预览，请在源码根目录执行 `npm ci` 和 `npm run dev`。离线时可打开 `build/ui/index.html`，按组件名搜索。

## 独立安装

使用 React 18.2 至 19 和支持 CSS 导入的 ESM 构建工具。

```sh
npm install limiui
```

### 新建项目

使用 Node.js 22.12 或更高版本，按提示选择 Vite 或 Next.js、模板和语言。项目规则默认关闭。

```sh
npx create-limiui@latest
```

<details>
<summary>可选的离线安装</summary>

将预先准备的组件压缩包放在应用根目录，确保 React 等其他依赖已安装或已缓存。

```sh
npm install ./limiui-1.0.1.tgz
```

</details>

### 中英文与自定义文案

```tsx
import 'limiui/styles.css';
import { LimiProvider, DatePicker } from 'limiui';

export function Schedule() {
  return (
    <div lang="en-US">
      <LimiProvider locale="en-US" messages={{ '选择日期': 'Pick a date' }}>
        <DatePicker />
      </LimiProvider>
    </div>
  );
}
```

`locale` 可选 `zh-CN`（默认）和 `en-US`。组件读取最近一层 Provider 的文案。省略 locale 时继承父级语言。自定义字典优先于内置翻译，缺省键使用当前语言。应用传入的标题、选项和数据保持原样。将文档或外层容器的 `lang` 与 `locale` 保持一致，以应用对应的字体、字距和行高。`useLimiLocale()` 提供 `locale`、`t` 和 `localize`。可用 `localize('联网搜索', 'Web search')` 选择示例文案。带参数的文案请保留 `{0}` 等位置标记。服务端渲染时首屏使用相同的语言设置。

### 样式

在应用入口引入一次完整样式。只需要设计变量和连续圆角的页面可单独引入 `limiui/tokens.css`。

组件类名使用 `limi-` 前缀，设计变量使用 `--limi-` 前缀，例如 `.limi-button` 和 `--limi-highlight`。

```tsx
import 'limiui/styles.css';
import { Button, Card, Toolbar } from 'limiui';

export function Actions() {
  return (
    <Card>
      <Toolbar size="lg">
        <Button type="submit">保存</Button>
        <Button type="reset" variant="secondary">重置</Button>
      </Toolbar>
    </Card>
  );
}
```

将 `data-theme="dark"` 设置在 `html` 上启用深色模式，`data-theme="light"` 恢复浅色。页面容器可使用 `background: var(--limi-page)`、`color: var(--limi-fg)`、`font-family: var(--limi-font-sans)`。表单和卡片自行应用组件样式。

## 智能输入栏

[AIComposer 智能输入面板](https://ui.limi.art/blocks/composer/?lang=zh) 支持两层布局。传入 `workspace={{ device, project, options }}` 后，设备、项目目录、更多选项和上下文用量移到上方，左下角保留附件和权限，右下角选择模型、调节推理强度、录音和发送。省略 workspace 则保持原布局。

- [工作区栏](https://ui.limi.art/components/composer-workspace/?lang=zh) 可单独用 `ComposerWorkspace` 包裹 `Sender`。device 和 project 各接收 items、value 和 onChange。options 中每个开关由 id、label、checked、onChange 控制。传给 AIComposer 的 context 用于展示用量和拦截超限提交。
- 演示在切换设备时更新目录，切换设备或目录后恢复只读，草稿和附件保留。示例不连接设备或读取项目。接入时由宿主检查目标和权限，提交时从受控状态读取位置、附带资料、权限、模型、推理强度和附件 ID。
- [会话权限](https://ui.limi.art/components/permission-picker/?lang=zh) 使用 `PermissionPicker`。传入 `permission={{ value: mode, onChange: setMode }}` 可切换只读与工作区。完全访问默认隐藏，仅在宿主支持时显式传入 `allowFullAccess: true`，二次确认才返回新值。权限偏好由宿主校验，单次工具授权仍使用 `ToolApproval`。
- [推理强度](https://ui.limi.art/components/reasoning-picker/?lang=zh) 使用 `ReasoningPicker`。点击输入栏的闪电按钮打开分档滑块，已选轨道和粒子随推理强度从青绿过渡到紫罗兰、琥珀橙。点击模型名切换模型，右上角重置到 `defaultEffort`（默认中）。传入 `variant="inline"` 可直接展示面板。通过 `reasoning={{ value: effort, onChange: setEffort, efforts: ['low', 'medium'] }}` 限制可选档位。切换模型时同步更新可用强度和当前值，避免请求携带模型不支持的参数。
- [语音输入](https://ui.limi.art/components/voice-input/?lang=zh) 使用 `VoiceInput` 的 `variant="icon"`。在 `Sender` 或 `AIComposer` 上设置 `voice` 开启麦克风。点击才请求授权，停止时释放麦克风，试听后可校对并追加至草稿。配置 `voice={{ transcribe }}` 传入转写服务，取消时中止请求。没有配置服务时可手动输入文字。

## 输入框附件

[ComposerAttachments 输入框附件](https://ui.limi.art/components/composer-attachments/?lang=zh) 把图片和文档放进消息正文上方的单行附件条。原来的 `Attachments` 仍用于独立文件列表。

- 单独使用 `ComposerAttachments` 时写作 `<ComposerAttachments items={files} onRemove={remove} onRetry={retry} />`，或将同一组参数作为 `Sender` 的 `attachments` 属性传入。通过 `onFiles` 接收选择、拖放、粘贴的文件。文件类型、数量、大小与实际内容需由接入方校验。
- `AIComposer` 默认使用图块，设置 `attachmentLayout="list"` 保留旧版列表。复用 `useFileQueue` 时将 `items`、`remove` 和 `retry` 分别接到 `queue.items`、`queue.onRemove` 和 `queue.onRetry`。传输函数接收文件、AbortSignal 和百分比回调，成功时返回业务附件标识。
- 保持每个文件的 id 稳定。进度为 0–100，显式的 waiting、uploading、ready、error 状态优先。所有文件就绪且有正文时才可发送。上传失败可重试，移除上传项会触发中止信号。发送消息时由业务方同时提交文件标识，成功后再清理列表。
- 本地图片由组件创建和释放临时预览地址。传入 `src` 时由调用方管理地址。普通文档默认显示名称和大小，通过 `onOpen` 交给自己的预览器。示例使用本地模拟队列，不会上传文件。

业务方提供 `upload` 和 `send`。前者响应中止信号并返回服务端文件 ID，后者使用正文和这些 ID 提交消息。下面的示例在消息提交失败时保留原文和附件，允许再次发送。

```tsx
import { useState } from 'react';
import { AIComposer, useFileQueue, type Transfer } from 'limiui/blocks';
import 'limiui/styles.css';
import 'limiui/blocks.css';

export function ChatInput({ upload, send }: {
  upload: Transfer;
  send: (text: string, fileIds: string[]) => Promise<void>;
}) {
  const queue = useFileQueue(upload);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  return <>
    <AIComposer value={draft} onChange={setDraft} disabled={sending}
      onFiles={queue.add}
      queue={{ items: queue.items, onRemove: queue.remove, onRetry: queue.retry }}
      onSubmit={async text => {
        setSending(true);
        setFailed(false);
        try {
          await send(text, queue.items.map(item => item.result!));
          queue.items.forEach(item => queue.remove(item.id));
          setDraft('');
        } catch {
          setFailed(true);
        } finally {
          setSending(false);
        }
      }}/>
    {failed && <small role="alert">发送失败，请再次发送。</small>}
  </>;
}
```

## 组合模块

[组合模块](https://ui.limi.art/blocks/?lang=zh) 收录 14 项。前 10 项通过 `limiui/blocks` 按需导入，基础样式之后再引入 `limiui/blocks.css`。独立入口与基础包共享 React。

[对话助手](https://ui.limi.art/blocks/chat/?lang=zh)、[筛选表格](https://ui.limi.art/blocks/filters/?lang=zh)、[表单校验](https://ui.limi.art/blocks/fields/?lang=zh)和[偏好设置](https://ui.limi.art/blocks/toggles/?lang=zh) 只依赖基础组件和 `limiui/styles.css`。打开对应的「代码」页签即可复制完整示例。

```tsx
'use client';
import 'limiui/styles.css';
import 'limiui/blocks.css';
import { AIComposer } from 'limiui/blocks';

export default function Example() {
  return <AIComposer onSubmit={text => console.log(text)} />;
}
```

| 使用场景 | 模块 | 使用方负责 |
| --- | --- | --- |
| 组织输入、上传 | `AIComposer`、`FileQueue`、`useFileQueue` | 传输、撤销、限额及文件权限 |
| 任务进度与检索 | `AgentProgress`、`WebSearch`、`SourceViewer` | 提供可公开的任务事件、检索数据和引用标识 |
| 采用结果与对比 | `ArtifactWorkspace`、`ModelCompare` | 版本存储、导出及模型调用 |
| 配置与观测 | `AgentBuilder`、`TrendChart`、`UsageDashboard` | 保存配置，传入单位一致的时间序列和用量数据 |

`limiui/catalog.json` 提供 103 个带样式导入的完整示例，`limiui/tokens.json` 包含默认变量、深色覆盖值和语义角色。变量以 CSS 形式保存，实际值取决于容器与媒体查询。

## 浏览目录

- [AI 网关主页](https://ui.limi.art/templates/gateway/?lang=zh) 和 [会议纪要主页](https://ui.limi.art/templates/notes/?lang=zh) 演示模型切换、用量估算、文字回放和纪要导出。
- [企业私有部署着陆页](https://ui.limi.art/templates/vault/?lang=zh) 和 [开发者日着陆页](https://ui.limi.art/templates/build/?lang=zh) 可生成评估清单、筛选场次与导出日历。四套网页同在 `limiui-sites-1.0.1.zip`，解压后双击 `index.html`，右上角网格按钮切换模板。价格、活动和模型为演示数据。

在[官网](https://ui.limi.art/?lang=zh)浏览示例，或在仓库根目录运行 `npm run preview:ui` 启动本地预览。双击构建生成的 `build/ui/index.html` 即可离线使用。

- [按任务查找](https://ui.limi.art/tasks/?lang=zh) 包含停止生成、单次授权、失败恢复和版本导出等场景。[应用模板](https://ui.limi.art/templates/?lang=zh) 含 2 个 AI 工作区、3 套 AI 工作流、3 套数据看板和 4 个产品主页与着陆页。
- [写作工作台](https://ui.limi.art/templates/writing/?lang=zh) 通过 `InlineEdit` 和 `DiffView` 审阅选区，`VoiceInput` 仅在点击后请求录音。语音转写由接入方提供。[按钮式语音输入](https://ui.limi.art/components/voice-input/?lang=zh) 可用 `<VoiceInput variant="button" buttonLabel="Tap to speak" onConfirm={setDraft} />`。
- [智能体工作台](https://ui.limi.art/templates/agent/?lang=zh) 以 `AgentPlan` 校验依赖，再单独授权。用 `MemoryChips` 管理偏好，用 `QuotaBanner` 表达可用额度。演示不写入长期存储。
- [智能分析](https://ui.limi.art/templates/analytics/?lang=zh) 通过 `InsightCard` 核对数据、用 `SuggestionBanner` 应用或撤销建议。三页合并为 `limiui-workflow-1.0.1.zip`，本地数据演示，无需密钥。
- [数据可视化](https://ui.limi.art/components/charts/?lang=zh) 提供 11 个可单独使用的图表组件。查看 [模型用量](https://ui.limi.art/templates/usage/?lang=zh)、[增长转化](https://ui.limi.art/templates/growth/?lang=zh) 和 [订阅收入](https://ui.limi.art/templates/revenue/?lang=zh)，或 [下载 React 看板工程](https://ui.limi.art/downloads/limiui-dashboard-1.0.1.zip)。解压直接打开 index.html，可离线筛选、查看单日明细并导出 CSV。项目中的 data.ts 用固定的 60 天示例数据演示计算口径，真实项目需替换日汇总和分时统计。
- [活动日历](https://ui.limi.art/components/activity-calendar/?lang=zh) 按自然年展示每日用量。传入 `<ActivityCalendar label="Token 活动" year={2024} data={[{ date: '2024-02-29', value: 3600 }]} />`。同日记录相加，缺失日期按零处理。切换到每周查看周一至周日的合计，切换到累计总量查看从年初至当天的总和。悬停、触摸或按方向键可读数，点击或回车通过 `onSelect` 取得日期范围与原始数值。
- [对话助手](https://ui.limi.art/templates/chat/?lang=zh) 支持多会话、收藏、提示词库、文稿编辑和分版本导出。[资料研究](https://ui.limi.art/templates/research/?lang=zh) 使用 8 份模拟访谈演示单次授权、原文核对、笔记与报告导出。工程运行与服务接入方式见各自压缩包内的 README。
- 从左栏进入任一组件，右侧可试用、重置示例、复制代码和查阅 API。手机端从左上角展开目录。
- 按 ⌘ K 或 Ctrl K 搜索中英文名称。方向键切换结果，回车打开，Esc 关闭。每个组件有独立地址，例如 `#button`、`#sidebar-layout` 和 `#sender`。
- `#components` 可按类别筛选、切换网格与列表。`#tokens` 可复制主题变量。`#blocks` 可预览全部组合模块，查看代码与相关组件。
- [AI 对话](https://ui.limi.art/components/ai/?lang=zh) 收录 37 个组件。[对话助手](https://ui.limi.art/blocks/chat/?lang=zh) 支持多轮提问、单次工具授权、停止、重新生成和逐版评价，使用本地模拟数据。
- [连续圆角](https://ui.limi.art/tokens/radii/?lang=zh) 展示各类表面的基础半径。[投影层级](https://ui.limi.art/tokens/shadows/?lang=zh) 可切换五档示例，查看当前主题的参数并复制 CSS。
- [Limi Motion](https://ui.limi.art/motion/?lang=zh) 提供缓动曲线对比、时间轴和可实际操作的组件。切换「减少动态效果」可检查整个文档站的静态反馈，刷新后恢复系统偏好。
- [图标库](https://ui.limi.art/icons/?lang=zh) 收录 76 个线性图标和 15 个文档图标。用中英文名称或文件扩展名搜索，切换尺寸或悬停动效，复制 SVG 或 React 用法。
- [悬浮助手](https://ui.limi.art/components/illustration/?lang=zh) 提供无道具的基础形象。[插画库](https://ui.limi.art/illustrations/?lang=zh) 按场景浏览 20 个空状态。选择卡片可重播动效、复制代码或下载静态与动效 SVG。右上角可打包下载全部 42 个文件。
- 「代码」默认独立安装，可切换为项目内引用，浏览器会记住你的选择。选择「独立安装」时请先按上文安装本地压缩包。

## 科技动效

[预览四款动效](https://ui.limi.art/components/scenes/?lang=zh)。场景在进入视口后加载绘制器。使用本地 Canvas 2D，无需提供地图密钥、图片地址或额外依赖。

| 组件 | 适用场景 | 参数 |
| --- | --- | --- |
| `DotGlobe` | 官网首屏、全球节点分布 | `variant="horizon"` 展示地平线，`"sphere"` 展示整球。可设置 `longitude`、`routes`。 |
| `ParticleWave` | 语音输入、生成等待 | `amplitude` 取 0 到 1.5，默认 1。需要显示音量时由业务传入归一化幅度。 |
| `OrbitCore` | 智能体调度、多模型协作 | `rings` 取 1 到 6，默认 4。 |
| `BeamFlow` | API 网关和路由分发 | `lanes` 取 2 到 13，默认两侧各 7 路。 |

```tsx
import 'limiui/styles.css';
import { DotGlobe, type GlobeRoute } from 'limiui';

const routes: GlobeRoute[] = [
  { from: [31.23, 121.47], to: [1.35, 103.82] },
  { from: [31.23, 121.47], to: [35.68, 139.69] },
];

export function Network({ paused = false }) {
  return <DotGlobe height={320} variant="sphere" longitude={115} routes={routes}
    label="上海至新加坡、东京的示意航线" interactive paused={paused} />;
}
```

航线使用 `[纬度, 经度]` 的角度值，北纬、东经为正。省略 `routes` 展示示例，传空数组仅绘制陆地。最多取前 48 条，跳过越界坐标和重合端点。地图来自 Natural Earth 1:110m 陆地数据（v5.1.2，公有领域），仅用于示意，不代表实时流量。

四款组件默认随容器宽度缩放，也可设置 `height`。通过 `color` 引用主题颜色，例如 `color="var(--limi-chart-indigo)"`。速度 `speed` 在 0 至 3 倍之间，`paused` 暂停并保留时间。系统或祖先容器设置减少动态效果时保留静态构图。无 `label` 的画布仅作装饰，默认不响应指针。作为背景时在前景提供可操作的暂停按钮和必要的文字说明。

## 图标库

从独立入口 `limiui/icons` 导入 `Icon`、`iconNames` 和类型 `IconName`、`IconProps`。主入口保留原有导出。图标使用 24 × 24 网格，线性图标继承文字颜色，文档图标按格式配色。`Icon` 的 `size` 默认 18。设置 `animated` 后，按钮或链接的悬停与键盘聚焦会带动内部图形。

```tsx
import 'limiui/styles.css';
import { Icon } from 'limiui/icons';

export function Send() {
  return <button type="submit" aria-label="发送消息"><Icon name="send" size={20} animated /></button>;
}
```

装饰图标默认隐藏读屏语义。按钮的可访问名称由文字或 `aria-label` 提供。独立传达信息的图形可以使用 `label` 指定名称。动效 SVG 请直接内联到 HTML 中，确保父按钮可以触发悬停和焦点反馈。纯静态场景可关闭动效再复制。

### 文档格式

`Attachments`、`FileCard`、`FileQueue` 自动显示格式图标。自定义附件行可使用 `FileIcon`，默认 22px。优先匹配文件名的最后一个扩展名，忽略大小写，未知时再查 MIME，最终回退到 `file-other`。此过程仅读取文件信息，上传校验由业务侧负责。

```tsx
import 'limiui/styles.css';
import { FileIcon, Icon } from 'limiui/icons';

export function Documents() {
  return <>
    <FileIcon fileName="报告.PDF" label="PDF 报告" />
    <FileIcon fileName="录音" mimeType="audio/mpeg" label="录音" />
    <Icon name="file-xls" size={24} label="工作簿" />
  </>;
}
```

用 `fileIconNames` 枚举文档图标，用 `getFileIconName(fileName, mimeType?)` 获取 `FileIconName`。支持 PDF、Word、Excel、PowerPoint、纯文本、Markdown、CSV、JSON、代码、压缩包、图片、音频、视频、设计稿与通用文件。

独立包的 `limiui/file-icons/` 内含 15 份静态 SVG 和 15 份可内联的动效 SVG，例如 `file-pdf.svg` 和 `file-pdf.motion.svg`。本地构建还会生成 `build/ui/limiui-file-icons-1.0.1.zip`。

## 在本项目中使用

文档站内部使用 `@/components/ui` 别名。下面展示独立项目的写法，应用入口需要先加载 `limiui/styles.css`。

```tsx
'use client';

import { useState } from 'react';
import { Button, SearchField, Toolbar } from 'limiui';

export function ModelFilter() {
  const [query, setQuery] = useState('');
  return (
    <Toolbar>
      <SearchField placeholder="搜索模型" value={query} onChange={e => setQuery(e.target.value)} />
      <Button variant="secondary" onClick={() => setQuery('')}>清空</Button>
    </Toolbar>
  );
}
```

## 左侧导航与右侧内容

`SidebarLayout` 将导航和内容分开，宽度不超过 800px 时自动使用左侧抽屉。点击导航链接或按 Esc 关闭抽屉。传入 `embedded` 可把两栏嵌入已有页面，保留分栏和内容自身高度。

传入 `collapsible` 后，侧栏顶部会显示收起按钮。收起后保留 52px 窄栏，按钮仍在栏内。再按一次即可展开，导航内容保持挂载。默认使用静态侧栏。

```tsx
'use client';

import 'limiui/styles.css';
import { SidebarLayout } from 'limiui';

export function Workspace() {
  return (
    <SidebarLayout collapsible label="项目导航" width="16rem" header={<strong>工作台</strong>}
      sidebar={<nav><a href="#overview">概览</a> · <a href="#settings">设置</a></nav>}>
      <main>
        <h1 id="overview">概览</h1>
        <section id="settings"><h2>设置</h2></section>
      </main>
    </SidebarLayout>
  );
}
```

## 组件选择

| 用途 | 组件 | 常用属性和约定 |
| --- | --- | --- |
| 操作 | `Button` | 默认 `type="button"`。支持 `primary`、`secondary`、`soft`、`ghost`、`danger`。传 `loading` 后禁止重复点击。 |
| 同排控件 | `Toolbar` | 设置一次 `size`，按钮、单行输入框、选择器和分段选择继承高度。 |
| 分段选择 | `SegmentedControl` | 传 `label`、`value`、`options`、`onChange`。每项可单独禁用。 |
| 输入 | `Input`、`Textarea`、`InputGroup` | 前两者的 `error` 为布尔值。带标签的 `InputGroup` 接收错误文案，自动关联标签和提示。 |
| 筛选 | `SearchField`、`Select` | 搜索框的 `inputClassName` 应用到内部输入控件。选择器使用 `option` 和 `optgroup` 定义内容，展开面板由 LimiUI 绘制。 |
| 布尔值 | `Checkbox`、`Switch` | 支持 `checked` 或 `defaultChecked`，使用 `onChange` 读取 `event.target.checked`。传 `label` 或 `aria-label`。 |
| 容器 | `Card` | `as` 可选 div、section、article。默认控制台白卡，另有 muted、outline、panel 和活动推广用的 promo。 |
| 信息 | `Metric`、`Badge` | 指标接收 `value` 和 `label`。标签的 `tone` 支持 neutral、info、success、warning、danger。用文字标明状态。 |
| 表格 | `Table` | 外框默认 12px 基础圆角、1px 细边框、无投影，可横向滚动。用 wrapperClassName 覆盖容器样式。为表格设置 caption 或 aria-label。 |
| 模态操作 | `Dialog` | 传 `title`、`open`、`onClose` 和内容。原生 dialog 管理焦点。Esc、遮罩和关闭按钮触发 onClose，由调用方更新 open。可用 `closeLabel` 翻译关闭按钮。 |
| 布局 | `SidebarLayout`、`Separator` | 布局接收 sidebar 和 children，可选 header 和 collapsible。分隔线用 orientation 设置方向。 |
| 导航 | `Breadcrumb`、`Tabs`、`Steps`、`Pagination` | 面包屑、标签页、步骤条传 items。步骤 current 从 0 开始，分页 page 从 1 开始，count 为总页数。 |
| 更多输入 | `RadioGroup`、`Slider`、`PasswordInput`、`TagInput` | 单选项传 options。滑条通过 onValueChange 返回数值。密码框可切换可见性。标签框通过 value 和 onChange 管理数组。 |
| 日期 | `DatePicker` | 用 `value` 和 `onChange` 管理 YYYY-MM-DD 字符串，或传 `defaultValue`。清空返回空字符串。用 `min`、`max` 限制可选范围，传 `name` 可提交表单。 |
| 数据可视化 | `LineChart`、`AreaChart`、`BarChart`、`DonutChart`、`RankChart`、`FunnelChart`、`Heatmap`、`ActivityCalendar`、`RadarChart`、`ScatterChart`、`Sparkline` | 直接从 limiui 导入，可替换数据、读数格式和配色 |
| 信息展示 | `Avatar`、`Accordion`、`Empty`、`Illustration`、`Tooltip` | 头像用 name 提供替代文本。折叠面板支持受控和非受控。提示的子元素应可聚焦。 |
| 任务状态 | `Progress`、`Spinner`、`Skeleton` | 已知完成比例时用 Progress，加载耗时未知时用 Spinner 或骨架占位。 |
| 反馈 | `Drawer`、`Alert`、`Toast` | 抽屉支持 left 和 right。Alert 在原位显示，Toast 由 open 和 onClose 控制。 |
| AI 对话 | `Bubble`、`Sender`、`Prompts`、`Conversations`、`Attachments` | 输入框用 onSubmit 发送，Shift + Enter 换行。提示集和会话列表使用 items。附件通过 onAdd 返回本地 File 数组。模型请求、上传和存储由接入方处理。 |
| 开始与追问 | `Welcome`、`Suggestion`、`MessageList`、`MessageQuote`、`FileCard` | 欢迎区默认由 Limi 助手打招呼。用 `heading="h1"` 设置页面主标题，传 `icon={null}` 隐藏插画。可在下方组合 `Prompts`，选中开场白后留给用户编辑。消息列表在用户向上阅读时暂停跟随。 |
| 生成过程 | `Thinking`、`ThoughtChain`、`ToolCall`、`ToolApproval` | 按事件更新任务和各步骤状态。只传入允许展示的进度摘要和已脱敏的工具参数、结果。 |
| 回答内容 | `StreamingText`、`Markdown`、`CodeBlock`、`Artifact` | 追加文本后传入当前全文。Markdown 支持常用语法子集，原始 HTML 作为文本显示。生成结果只渲染应用提供的可信预览。 |
| 引用资料 | `Citation`、`Sources` | 行内引用的 index 从 1 开始，与来源列表顺序保持一致。用 onSelect 在应用内打开指定资料。 |
| 消息操作 | `MessageActions`、`Feedback`、`MessageBranch` | 复制、重新生成、编辑、评价与版本切换。版本序号从 1 开始，建议按版本保存评价。 |
| 对话设置 | `ModelPicker`、`ContextUsage` | 在 Sender 的 prefix 中选择模型、显示用量。用量来自服务端计数，组件只负责展示。 |

页面跳转保留链接语义，使用 `<a className={buttonClassName({ size: 'hero' })} href="/model">浏览模型</a>`。在 Next.js 中可将同一 className 传给 Link。轻量文字链接使用 `limi-text-link`，悬停和键盘聚焦时只改变文字颜色。

## 复选与单选

- [Checkbox 复选框](https://ui.limi.art/components/checkbox/?lang=zh) 支持点击文字或按空格切换。表头的 `checked` 表示全部可选行已勾选。通过 `ref` 设置 `input.indeterminate` 来显示部分选中的短横，更新选择或切页时重新计算。示例中禁用的「视频」不计入总数。
- [RadioGroup 单选组](https://ui.limi.art/components/radio-group/?lang=zh) 使用唯一的选项值。方向键跳过禁用项，切换时前一个圆心收起，新圆心轻弹展开。表单内的不同组应使用不同的 `name`，也可省略以自动生成。
- 两种控件都支持受控值与非受控初始值。保留原生输入的表单校验、提交和键盘行为。动效跟随系统偏好，外层设置 `data-motion="reduced"` 可关闭局部动效。

## 空状态与场景插画

使用 `<Empty scene="search" />` 同时渲染插画、标题与说明。可用 `title` 和 `description` 替换当前语言的默认文案，子元素用于操作。仅传 `title` 时不会额外附加收件箱说明。`icon` 可替换插画，`icon={null}` 隐藏图形。表格、卡片与整页分别建议使用 `sm`、`md`、`lg`。

用 `<Illustration />` 显示基础助手，或用 `<Illustration name="chat" size={224} aria-label="开启对话" />` 指定场景。默认播放一次，传 `animated={false}` 保持静态。用 `Illustration.scenes` 获取预设文案，场景名类型为 `IllustrationName`。完整清单、SVG 路径与扩展方式见[插画规范](ILLUSTRATIONS.md)。

## 接入 AI 生成进度

用同一个消息标识关联进度、工具回执和回答。每个节点保留自己的 id，按照收到的事件更新 `pending`、`running`、`success`、`error` 或 `stopped`。思考摘要完成后，回答仍可以继续流式输出。

[并行工具调用示例](https://ui.limi.art/components/tool-call/?lang=zh) 中，文字结束只关闭 `StreamingText` 的光标。按调用 ID 更新各自的 `ToolCall`，先返回的结果立即展示。另一项仍在运行时，`MessageList` 保持 `busy`，消息显示「执行中 · 已完成 1/2」。示例用本地回执模拟两项查询，最后一项返回即结束。若业务还会生成总结，保持忙碌直到收到整轮结束事件。失败或停止时保留已有结果，重试只更新失败项。

`Thinking`、`ThoughtChain` 与 `ToolCall` 的运行状态统一使用 `--limi-ai-running`。20px 图标槽内的四个圆点每 2400 ms 沿弧线聚拢、散开一次，文字保持静止。圆点常规直径为 5px，思考链路中为 4px，使展开范围与 12px 完成图标一致。系统或容器减少动态效果时显示静态四芒星。详见[思考动效](MOTION.md#思考中)。

`Thinking` 进入 `running` 时从 `0.0 秒` 开始自动计时，每 0.1 秒原位更新一次，整秒保留小数位。完成、失败或停止时保留本次耗时，重播时归零。展示历史消息时可传 `duration={3.2}` 指定实际秒数，未经历运行状态且没有传入耗时的消息只显示状态。传 `showDuration={false}` 可隐藏计时。

```tsx
import { Thinking, ThoughtChain, StreamingText, type AIStatus, type ThoughtChainItem } from 'limiui';

type ReplyProps = { status: AIStatus; steps: ThoughtChainItem[]; text: string; streaming: boolean };

export function Reply({ status, steps, text, streaming }: ReplyProps) {
  return (
    <>
      <Thinking status={status} defaultOpen>
        <ThoughtChain items={steps} />
      </Thinking>
      <StreamingText text={text} streaming={streaming} />
    </>
  );
}
```

- 需要授权时暂停推进，在链路外显示 `ToolApproval`，确保折叠后仍可操作。由业务端核验授权并执行工具，拒绝或取消后终止该次请求。
- 将停止操作接入请求的取消函数，保留已经显示的回答。再次生成时使用新版本标识，丢弃旧请求迟到的片段。仅在业务允许重试时提供 `onRetry`。
- 让 `MessageList` 铺满对话容器，用 `contentMaxWidth={640}` 单独限制居中的消息列宽度。输入框使用同样的最大宽度和 `--limi-message-inset` 两侧留白，滚动条留在容器边缘。
- 在 `MessageList` 上设置 `busy`，完成、等待用户操作或停止时清除。系统或容器减少动效时保留可读的状态与结果。
- 完整示例的 Pro 和 Flash 只改变本地事件的播放速度。组件包不包含模型服务、文件上传或会话持久化。

## 滑动输入

用 `Slider` 调整数值，用 `variant="timeline"` 控制播放进度。两种样式共享自绘轨道、滑块和键盘交互。时间轴上的长短刻度只帮助定位，吸附间距由 `step` 决定。

时间轴的指示线宽 1px、高 32px，固定在进度线末端。直径 12px 的实心圆形播放头盖住指示线中段，上下各露出 10px 并渐隐。播放头与 4px 高的轨道沿 44px 高操作区的水平中线对齐。刻度与静止的播放头相隔 4px。点击或拖动整条操作区都可以调整进度。

```tsx
import { useState } from 'react';
import { Slider } from 'limiui';

export function Timeline() {
  const [position, setPosition] = useState(0);
  return <Slider aria-label="预览进度" variant="timeline" step="any"
    value={position} onValueChange={setPosition}
    formatValue={n => Math.round(n) + '%'} />;
}
```

- 传入 `aria-label` 或 `aria-labelledby`。松手后滑块保留焦点，隐藏焦点环。可直接用方向键微调，Page Up 和 Page Down 大步调整，Home 和 End 跳到两端。键盘操作时恢复焦点提示。
- 需要表单提交时传入 `name`。非受控模式的 `defaultValue` 会随表单重置。禁用时跳过提交，只读时保留表单值。
- 从 0.3 升级时，`ref` 改为可聚焦的 `HTMLSpanElement`，数值参数传数字。优先通过 `onValueChange` 接收数值，也保留 `onChange` 和 `onInput` 的 `event.currentTarget.valueAsNumber` 读法。

## 设计规则

- 选中、当前项、进度和焦点统一用 `--limi-highlight`，浅色为纯黑 `#000`，深色为 `#f5f5f5`。实色高亮上的文字和图标用 `--limi-on-highlight`。导航当前项可加重字重、配中性浅底。品牌蓝和链接色不用于控件高亮。
- 文本框、搜索框、密码框、标签输入和消息输入框聚焦时只加深内描边颜色，线宽保持不变，不叠加外圈或光晕。校验错误时保留红色描边与错误提示。
- 主操作使用主题反色。状态色搭配短文案。普通卡片使用实色，活动卡片可使用浅青背景。
- 尺寸以 16px 根字号为基准。工具栏 `sm`、`md`、`lg` 和 `hero` 对应 32、36、40 和 48px。优先在父级设置，同排子项保持同高。首页链接额外用 `size="hero"` 设置最小宽度及内边距。
- 表格使用独立的 `--limi-radius-table`，基础半径 12px。控件、首页按钮、卡片、弹窗和推广面板的基础半径依次为 8、12、18、20 和 24px。自定义表面使用 `squircle` 配合 `--squircle-radius`。支持连续圆角时使用 1.84 倍半径，其他浏览器用普通圆角。
- 字号采用 `--limi-text-*`，常用间距采用 `--limi-space-*`。示例页「设计规范」列出了主题色、文字层级、间距和圆角。
- [交互行间距](https://ui.limi.art/tokens/spacing/?lang=zh) 在常态设置。文件卡片、建议追问与会话等图文行两端使用 `--limi-row-inset`（12px）。折叠标题、来源和短操作使用 `--limi-row-inset-sm`（8px）。纯图标按钮使用固定点击区域，图标居中。悬停时不改变内边距、尺寸和文本位置，箭头轻移后仍要留出空间。
- [选择器](https://ui.limi.art/components/select/?lang=zh) 与 `ModelPicker` 共用下拉面板。对勾标识当前值，浅底色跟随悬停与键盘导航。方向键、Home 和 End 移动高亮，回车或空格确认，Esc 取消。面板距触发器 6px，下方空间不足时可向上展开。
- `Select` 的 `className` 和 `style` 作用于外层，`id` 用于关联触发器和标签。内部保留表单字段，支持 `value`、`defaultValue`、`name`、`required` 和表单重置。通过 `ref` 访问 HTMLSelectElement，通过 `onChange` 读取 `event.currentTarget.value`。
- 可拖动的数值输入统一复用 `Slider`，避免展示系统默认滑条。拖动时读数与滑块同步。浮层上方预留空间，已有固定读数时可用 `showTooltip={false}` 避免遮挡。只读的任务进度使用 `Progress`。
- 交互使用 `--limi-motion-*` 组合变量。悬停进入 150 ms、移出 200 ms，按下 90 ms、松开 280 ms，选中位移 280 ms，菜单展开 200 ms、收起 160 ms。自定义小按钮可加 `limi-interactive`，用法见[动效规范](MOTION.md#交互过渡)。设计工具可读取 `tokens.json` 的 `motion` 字段。
- 需要退场时保持 Dialog、Drawer、Toast 挂载，通过 `open` 切换。Bubble 只为新增消息启用 `appear`。用 `<Bubble summary="待办">周三确认排期</Bubble>` 展开和收起正文。在容器上使用 `data-motion="reduced"` 可以单独关闭动效。

## 描边

表格行线、折叠面板和布局分隔线用 `--limi-border-divider`。卡片和表格外框用 `--limi-border-surface`。这两种结构线保持 1px，通过颜色区分层次。

输入框和次按钮使用 `--limi-border-control`。输入框悬停和未选中的单选、复选框使用 `--limi-border-hover`。选中和聚焦沿用 `--limi-highlight`。

输入框、搜索框、密码框、文本域、选择器、标签和消息输入共用一条零偏移、零模糊的内投影。线宽由 `--limi-field-stroke-width` 控制，默认 1px。`--limi-field-stroke-mix` 默认 62%，将状态色与表面色混合，聚焦时以黑色为基色，深色模式反白。校验报错采用 82% 的红色。原边框占位移入内边距，保持控件高度与内容位置。高对比度和强制颜色模式使用 1px 实线。

次按钮等其他控件继续使用 `--limi-control-border-width`，常规屏幕为 1px，2 倍及以上像素密度下为 0.5px。

输入框、选择器和标签输入使用 8px 基础半径，消息输入框使用 18px 基础半径。它们与按钮共用连续圆角和 `--limi-squircle-scale`。内描边沿控件自身的连续圆角绘制，无需第二套转角路径。悬停、聚焦和报错时保持轮廓和线宽一致。

## 投影层级

根据控件与背景的关系选择一档投影。短阴影描出边缘，长阴影体现距离。深色主题保持相同的偏移和模糊范围，提高黑色阴影的不透明度。

| 层级 | CSS 变量 | 适用场景 |
| --- | --- | --- |
| 00 无投影 | `--limi-shadow-none` | 表格、静态卡片和嵌套内容，用边框或底色分隔 |
| 01 控件 | `--limi-shadow-control` | 滑块、开关、分段选项和主按钮悬停 |
| 02 抬起 | `--limi-shadow-raised` | 可操作卡片悬停或获得焦点、活动卡片 |
| 03 浮层 | `--limi-shadow-floating` | 下拉面板、Tooltip、Toast 和滑条读数浮层 |
| 04 模态 | `--limi-shadow-modal` | Dialog 与 Drawer 的外层容器，搭配独立遮罩 |

一个表面只用一档外投影。弹窗中的表格保持无投影。焦点环、分隔线、材质内高光独立处理。悬停过渡写在常态，移入和移出共用动效变量。

```css
.project-card {
  box-shadow: var(--limi-shadow-none);
  transition: box-shadow var(--limi-time-base) var(--limi-ease-in);
}
.project-card:is(:hover, :focus-within) {
  box-shadow: var(--limi-shadow-raised);
}
```

## 维护和验证

在仓库根目录使用 Node.js 22 或更高版本和 npm，首次运行前执行 `npm ci`。

| 命令 | 结果 |
| --- | --- |
| `npm run build:ui` | 生成 `build/ui/limiui-1.0.1.tgz`、`build/ui/limiui-illustrations-1.0.1.zip`、`build/ui/limiui-dashboard-1.0.1.zip`、`build/ui/limiui-workflow-1.0.1.zip`、`build/ui/package/` 和可直接双击的 `build/ui/index.html` |
| `npm run preview:ui` | 构建后在本机 3101 端口启动示例页，可用 PORT 指定端口 |
| `npm run test:ui` | 从源文件构建，检查导出、表单语义、样式、模板接口、分发和离线预览 |
| `npm run verify:ui` | 含上述检查，并在临时目录解压五个工程，安装、编译、运行服务测试和 React 18 / 19 消费测试 |
| `npm run build` | 构建组件包、五套示例工程、离线预览和可部署的文档站 |

公共入口位于 `src/components/ui/index.ts`。设计变量在 `theme.css`，各组组件在同目录的 TSX 和 CSS 文件中。新样式文件要加入 `scripts/build-ui.mjs`。为组件补充 `ui/examples/<id>.tsx` 和 `ui/*-docs.ts` 中的 API 说明，并在 `ui/catalog.ts` 注册。目录、搜索、示例与详情页共用这份清单。
