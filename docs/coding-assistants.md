# 用 AI 编程工具接入 LimiUI

[返回首页](../README.zh-CN.md) · [English](coding-assistants.en.md)

在已有的 React 项目中，让编程工具先读本地组件目录，再生成界面。以下示例使用 LimiUI 1.0.0，支持 React 18.2 到 19 和能处理 CSS 的 ESM 构建工具。新项目可先按[快速开始](getting-started.md)配置。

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

`demos` 中每项都有 `name`、`kind`、`props` 和 `example`。组件从 `limiui` 导入，图标从 `limiui/icons` 导入，组合模块从 `limiui/blocks` 导入。`recipe` 是可复制的源码示例。可以通过[官网文本索引](https://ui.limi.art/llms.txt)查找文档，版本有差异时以本地包的导出和类型声明为准。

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
