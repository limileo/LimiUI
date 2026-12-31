# 在 React 项目里用上 LimiUI

[返回首页](../README.zh-CN.md) · [English](getting-started.en.md)

先在[在线编辑器](https://ui.limi.art/playground/?lang=zh)里试试组件。修改 TSX 后就能看到效果，满意后把代码复制到项目里。

预览在浏览器内运行，内置 React、LimiUI、图标和组合模块。按 Ctrl+Enter 或 ⌘+Enter 可手动运行。草稿仅保留在当前标签页。发布前请在项目中运行类型检查。

## 从 npm 安装

在 React 应用根目录执行以下命令。

```sh
npm install limiui
```

在应用入口引入一次 `limiui/styles.css`，然后试用[日期选择器示例](../README.zh-CN.md#start)或浏览[组件文档](https://ui.limi.art/components/?lang=zh)。使用版本匹配的 React 和 React DOM（18.2 至 19），构建工具需支持 ESM 和 CSS 导入。

## 新建 TypeScript 项目

使用 Node.js 22.12 或更高版本。在父目录运行 [create-limiui](../packages/create-limiui/README.md)，无需克隆仓库。向导支持简体中文和英文。助手规则默认关闭。

```sh
npx create-limiui@latest
```

如果使用 `create-limiui@1.0.0` 生成项目，进入新目录执行 `npm install limiui@1.0.1` 即可升级模板锁定的组件库。

也可以直接运行下面任意一组命令。目录已存在时会停止。省略 `--install` 时，请在新目录执行 `npm install`。

### Vite 数据看板

```sh
npx create-limiui@latest my-board --framework vite --template dashboard --lang zh --yes --install
cd my-board
npm run dev
```

在 `main.tsx` 引入样式，编辑 `Dashboard.tsx` 替换示例数据。切换 7 天和 14 天，图表和汇总应同步变化。

### Next.js AI 工作台

```sh
npx create-limiui@latest my-chat --framework next --template ai --lang zh --yes --install
cd my-chat
npm run dev
```

`app/layout.tsx` 加载样式，`App.tsx` 定义客户端边界。`Workspace.tsx` 模拟本地回复，支持发送和停止。接入模型时将密钥留在服务端。将 `--template` 改为 `blank` 可创建空白项目。生成前可加 `--tools codex,cursor,claude` 选择[项目规则](coding-assistants.md)。

在新项目运行 `npm run check` 和 `npm run build` 检查类型和生产构建。运行 `npm run dev` 后打开终端显示的地址。

## 按需引入

| 需要 | 引入方式 |
| --- | --- |
| 基础控件 | 从 `limiui` 按名称导入，在应用入口加载一次 `limiui/styles.css` |
| 图标 | 从 `limiui/icons` 导入 `Icon` 或 `FileIcon` |
| 可导入模块 | 从 `limiui/blocks` 导入，基础样式之后再加载 `limiui/blocks.css` |
| 源码示例 | 从「组合模块」复制完整示例。`@/components/ui` 是仓库内部别名 |
| 仅设计变量 | 加载 `limiui/tokens.css`，完整样式已包含这些变量 |

[选择组件](patterns.md) · [主题与中英文](customization.md) · [模型服务](model.md) · [排查问题](faq.md)

## 从源码构建（可选）

在 LimiUI 源码根目录使用 Node.js 22 和 npm。需要安装依赖的步骤可使用网络或完整的本地缓存。

```sh
npm ci
npm run build
```

- `build/ui/limiui-1.0.1.tgz` 是应用安装的包，含样式和类型声明。
- `build/ui/index.html` 是可独立打开的离线文档。按 ⌘ K 或 Ctrl K，搜索 `DatePicker`，打开「代码」并选择「独立安装」。
- `npm start` 启动已构建的[本地文档](http://127.0.0.1:3101/guide?lang=zh)。`npm run dev` 会先构建一次。修改源码后重新构建并刷新。

仓库中的发布计划示例默认从 npm 安装。执行 `npm run example -- vite my-vite` 或 `npm run example -- next my-next`，然后在新目录运行 `npm install`、`npm run dev`。对照 [Vite 入口](examples/vite/main.jsx)和 [Next.js 根布局](examples/next/app/layout.jsx)查看样式加载顺序。需要测试本地包时，在构建后给生成命令追加 `--offline`。其他依赖仍需要网络或缓存。

## 可选的压缩包安装

将压缩包复制到含有应用 `package.json` 的目录，在该目录执行以下命令。

```sh
npm install ./limiui-1.0.1.tgz
npm ls limiui react react-dom
```

保留压缩包及锁文件，确保其他机器能解析 `file:` 路径。
