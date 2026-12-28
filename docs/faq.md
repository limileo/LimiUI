# 常见问题

[返回首页](../README.zh-CN.md) · [English](faq.en.md)

## 如何查看示例和 API？

打开[组件目录](https://ui.limi.art/components/?lang=zh)，点击组件名查看 API，切换「代码」复制示例。要在本地预览，请在 LimiUI 根目录执行 `npm ci` 和 `npm run dev`。构建后也可以直接打开 `build/ui/index.html`。`build/ui/site/` 需要通过 HTTP 访问。

## 安装时提示找不到压缩包怎么办？

如需改用公开包，在应用目录执行 `npm install limiui@1.0.0`，提交更新后的依赖清单和锁文件。仅在继续使用离线包时，才需要在 LimiUI 根目录运行 `npm run build`。从 `build/ui/` 复制 `limiui-1.0.0.tgz` 到应用根目录，再按[安装步骤](getting-started.md)操作。检查当前目录、文件名与锁文件中的 `file:` 路径。在 CI 中也要提供相同文件。

## 为什么示例目录已存在？

生成器会保护已有文件。换一个新的目录名，或进入旧目录执行 `npm install`、`npm run dev`。默认预览端口被占用时，已构建的文档站可使用 `PORT=3102 npm start`（macOS、Linux），并相应修改本机链接端口。

## 样式缺失、主题没有生效？

在应用入口加载 `limiui/styles.css`。模块还需要之后的 `limiui/blocks.css`。检查全局重置样式和最近的 `data-theme`。按[主题指南](customization.md)检查页面自身的背景、文字和变量覆盖。

## 复制后无法解析导入，或 Next.js 报客户端错误？

选择独立安装模式，使用 `limiui`、`limiui/icons` 和 `limiui/blocks`。交互组件文件首行放 `'use client'`，在客户端定义事件处理器。Vite 构建提示忽略该指令时，查看退出码与最终产物。四个源码示例需要复制到应用中。

## 英文界面里还有中文，或者切换时草稿丢失？

同时更新 `LimiProvider.locale` 和 `lang`。检查业务选项、占位符和自定义 `messages`。在组件内部读取当前语言。以稳定 ID 作为 key。文件名和用户输入应保持原样。

## 为什么输入框不会自动调用模型？

`AIComposer` 通过 `onSubmit` 提交文本。独立示例的发布计划只更新预览。需要生成回答时，按[模型接入指南](model.md)运行带服务的起步工程。切勿把密钥写入浏览器代码。

## 如何报告问题？

附上版本、最小复现、浏览器、语言、主题、窗口宽度和预期结果。可使用[缺陷模板](../.github/ISSUE_TEMPLATE/bug.yml)。安全问题请按[私密反馈流程](../SECURITY.md)处理。
