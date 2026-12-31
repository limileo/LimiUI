# 用 AI 编程工具接入 LimiUI

[返回首页](../README.zh-CN.md) · [English](coding-assistants.en.md)

在已有的 React 项目中，让编程工具先读本地组件目录，再生成界面。以下示例使用 LimiUI 1.0.1，支持 React 18.2 到 19 和能处理 CSS 的 ESM 构建工具。新项目可先按[快速开始](getting-started.md)配置。

## 接入 MCP 服务

[本地服务](../scripts/limiui-mcp.mjs)通过标准输入输出通信，提供四个只读工具。启动时读取组件目录、设计变量和组合模块声明。使用 Node.js 22.12 或以上版本，从仓库运行。

```sh
git clone https://github.com/limileo/LimiUI.git
cd LimiUI
npm ci
npm run build
```

使用 [Codex CLI](https://developers.openai.com/codex/mcp/) 时，在仓库目录的 POSIX 终端执行下方命令，注册仓库构建的组件目录。注册后请保留该目录。需要移除配置时执行 `codex mcp remove limiui`。

```sh
codex mcp add limiui -- node "$PWD/scripts/limiui-mcp.mjs"
```

要查询业务项目安装的版本，在命令末尾追加 `--project /absolute/path/my-app`。如果读不到指定项目的目录，服务会停止启动。升级版本后请重启服务。使用 `mcpServers` JSON 的客户端可合并以下配置，并替换两个绝对路径。删除最后两个参数即可改用仓库构建的目录。

```json
{
  "mcpServers": {
    "limiui": {
      "command": "node",
      "args": ["/absolute/path/LimiUI/scripts/limiui-mcp.mjs", "--project", "/absolute/path/my-app"]
    }
  }
}
```

试着问助手「找到智能输入框，查看属性和 TSX 示例，再查一下表格的圆角变量」。`search_components` 应找到 `blocks/composer`，`get_component` 应返回 `AIComposerProps`，`get_example` 应返回 TSX，`get_tokens` 应能用 `light` 分组和 `radius` 关键词查到对应变量。四个工具的结构化结果均包含目录版本。

## 使用 Agent Skill

使用 [技能目录](../skills/limiui/SKILL.md) 时请保留 `scripts/`。在应用项目中先检查是否有同名技能，再把整个目录复制到 `.agents/skills/limiui`，供 [Codex](https://developers.openai.com/codex/skills/) 发现。在新会话里试试「用 $limiui 添加带附件的对话输入框」。未配置 MCP 时也能使用。安装 LimiUI 后，可在应用根目录直接验证查询脚本。

```sh
node .agents/skills/limiui/scripts/lookup.mjs search "chat input"
node .agents/skills/limiui/scripts/lookup.mjs component AIComposer
node .agents/skills/limiui/scripts/lookup.mjs example blocks/composer
node .agents/skills/limiui/scripts/lookup.mjs tokens light radius
```

## 分享文档链接

可以把[精简索引](https://ui.limi.art/llms.txt)、[单个 Markdown 示例](https://ui.limi.art/blocks/composer.txt)或[完整参考](https://ui.limi.art/llms-full.txt)发给能读取网页的助手。建议从精简索引找到条目，再按需读取示例。

`limiui@1.0.0` 的 ChatAssistant 示例保留了早期的下载提示。从 1.0.1 起，包内示例也已改用 npm。安装时请以快速开始指南为准。

## 让工具读到项目规则

新建项目时可以先运行 `npx create-limiui@latest`，在向导中选择助手。也可用 `--tools codex,cursor,claude` 指定任意组合。只在新目录写入所选规则。

把[这段 LimiUI 规则](../packages/create-limiui/templates/limiui-instructions.md)合并到**使用组件库的应用**根目录下的 `AGENTS.md`，保留团队原有约定。只需维护一份内容。

- [Codex](https://developers.openai.com/codex/guides/agents-md/) 在项目目录启动新会话，检查从根目录到工作目录适用的指令。留意同目录下优先读取的 `AGENTS.override.md`。
- [Cursor](https://cursor.com/docs/context/rules) 可直接读取根目录的 `AGENTS.md`。如果只想对部分文件应用规则，也可以把这段内容放在 `.cursor/rules/` 下的项目规则中并指定匹配范围。
- [Claude Code](https://code.claude.com/docs/en/memory) 在根目录的 `CLAUDE.md` 中单独加一行 `@AGENTS.md`，即可引用这份规则。已有引用时只保留一次。

在新会话里先问「这个项目从哪里读取 LimiUI 的示例？要加载哪些样式？」确认工具能指出具体文件。

## 按安装版本查 API

在应用根目录执行。已经安装时保留项目锁定的版本，跳过安装命令。

```sh
npm install limiui
```

```sh
node -e 'const {demos}=require("limiui/catalog.json"); console.log(demos.find(d => d.name === "LineChart").example)'
```

`demos` 中每项都有 `name`、`kind` 和 `example`。基础组件还提供 `props`，组合模块的类型签名可查阅 `blocks.d.ts`。组件从 `limiui` 导入，图标从 `limiui/icons` 导入，组合模块从 `limiui/blocks` 导入。`recipe` 是可复制的源码示例。可以通过[官网文本索引](https://ui.limi.art/llms.txt)查找文档，版本有差异时以本地包的导出和类型声明为准。

## 试着生成一个请求看板

> 读取已安装的 LimiUI 目录，用 Card、Metric、SegmentedControl 和 LineChart 做一个请求看板。使用连续 14 天的虚构数据，默认显示最近 7 天。切换周期时让总数和曲线同步更新。区分空数据与零请求。中文切到英文时保留周期，检查 320px 宽度和键盘操作，最后运行项目的类型检查和构建。

对照实现可以直接运行。将 [Dashboard.tsx](../packages/create-limiui/templates/Dashboard.tsx) 放在 `App.tsx` 旁，在应用入口使用下面的代码。已经全局加载样式时保留原来的导入即可。使用 Next.js App Router 时将全局样式放在根布局中，保留看板的 `'use client'`。

```tsx
import 'limiui/styles.css';
import { LimiProvider, type LimiLocale } from 'limiui';
import Dashboard from './Dashboard';

export default function App({ locale = 'zh-CN' }: { locale?: LimiLocale }) {
  return (
    <main lang={locale} style={{ maxWidth: 720, margin: '0 auto', padding: 16 }}>
      <LimiProvider locale={locale}>
        <Dashboard />
      </LimiProvider>
    </main>
  );
}
```

## 核对生成结果

- 示例数据最近 7 天共 **9,930** 次请求，14 天共 **16,910** 次。切换时检查折线覆盖的日期，试用键盘切换周期。
- 保持 14 天选中，将 `locale` 改为 `en-US`。检查数字、图表日期和读屏标签。窄屏下允许周期选项换到下一行。
- 传入 `days={[]}` 时显示「暂无请求数据」。传入连续的每日记录且请求数全为零时，总数应为 0。接入实际数据时按日期升序传入每天一条的记录。
- 需要组合模块时，在基础样式之后引入 `limiui/blocks.css`。主题和动效设置见[定制指南](customization.md)。遇到示例与组件不一致，请[反馈文档问题](https://github.com/limileo/LimiUI/issues/new?template=docs.yml)。
