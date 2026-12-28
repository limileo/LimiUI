# 在 React 项目里用上 LimiUI

[返回首页](../README.zh-CN.md) · [English](getting-started.en.md)

## 从 npm 安装

在 React 应用根目录执行以下命令。

```sh
npm install limiui
```

在应用入口引入一次 `limiui/styles.css`，然后试用[日期选择器示例](../README.zh-CN.md#start)或浏览[组件文档](https://ui.limi.art/components/?lang=zh)。使用版本匹配的 React 和 React DOM（18.2 至 19），构建工具需支持 ESM 和 CSS 导入。

## 从源码构建（可选）

在 LimiUI 源码根目录使用 Node.js 22 和 npm。需要安装依赖的步骤可使用网络或完整的本地缓存。

```sh
npm ci
npm run build
```

- `build/ui/limiui-1.0.0.tgz` 是应用安装的包，含样式和类型声明。
- `build/ui/index.html` 是可独立打开的离线文档。按 ⌘ K 或 Ctrl K，搜索 `DatePicker`，打开「代码」并选择「独立安装」。
- `npm start` 启动已构建的[本地文档](http://127.0.0.1:3101/guide?lang=zh)。`npm run dev` 会先构建一次。修改源码后重新构建并刷新。

## 从空目录开始

下面两条路径任选一条，均从 LimiUI 根目录开始。生成器创建新目录，复制源码、样式和当前版本的组件包。目录已存在时会停止，原有文件保留。生成后可以将整个目录移到仓库外。

### Vite

```sh
npm run example -- vite build/my-vite
cd build/my-vite
npm install
npm run dev
```

[页面入口](examples/vite/index.html) 包含根节点。[main.jsx](examples/vite/main.jsx) 按基础样式、模块样式、业务样式的顺序引入 CSS，用 `createRoot` 挂载应用。已有 Vite 项目保留自己的根节点。

### Next.js App Router

```sh
npm run example -- next build/my-next
cd build/my-next
npm install
npm run dev
```

[根布局](examples/next/app/layout.jsx) 设置首屏语言并加载全局样式。[页面](examples/next/app/page.jsx) 保持为服务端组件。[Demo.jsx](examples/Demo.jsx) 顶部的 `'use client'` 划定交互边界，状态和回调放在这里。服务端传入可序列化的初始值。

### 检查结果

打开终端显示的地址。选择发布日期，写一条更新并提交。预览显示日期和原文。切换为英文和深色模式，日期值和原文应保留。示例只更新页面状态，刷新会重置。停止开发服务后在生成目录执行 `npm run build` 验证生产构建。

## 从压缩包安装

将压缩包复制到含有应用 `package.json` 的目录，在该目录执行以下命令。

```sh
npm install ./limiui-1.0.0.tgz
npm ls limiui react react-dom
```

保留压缩包及锁文件，确保其他机器能解析 `file:` 路径。

## 按需引入

| 需要 | 引入方式 |
| --- | --- |
| 基础控件 | 从 `limiui` 按名称导入，在应用入口加载一次 `limiui/styles.css` |
| 图标 | 从 `limiui/icons` 导入 `Icon` 或 `FileIcon` |
| 可导入模块 | 从 `limiui/blocks` 导入，基础样式之后再加载 `limiui/blocks.css` |
| 源码示例 | 从「组合模块」复制完整示例。`@/components/ui` 是仓库内部别名 |
| 仅设计变量 | 加载 `limiui/tokens.css`，完整样式已包含这些变量 |

[选择组件](patterns.md) · [主题与中英文](customization.md) · [模型服务](model.md) · [排查问题](faq.md)
