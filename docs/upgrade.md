# 升级到 1.0.1

[返回首页](../README.zh-CN.md) · [English](upgrade.en.md) · [更新记录](../CHANGELOG.md)

## 从 1.0.0 升级

嵌入式 `SidebarLayout` 现在会沿外框圆角裁切侧栏。更新样式后，检查展开和收起时的四个角。[并行工具调用示例](https://ui.limi.art/components/tool-call/?lang=zh)演示了文字结束后如何分别更新两个工具的状态。现有组件的导入方式和属性保持不变。

## 安装与验证

从 0.20、0.21 或 1.0.0 升级时，保留原有依赖清单和锁文件，在应用根目录执行以下命令。

```sh
npm install limiui@1.0.1
npm ls limiui react react-dom
```

如需继续使用本地压缩包，在新版 LimiUI 源码根目录运行 `npm ci` 和 `npm run build`。将 `build/ui/limiui-1.0.1.tgz` 复制到应用根目录，改用以下命令安装。

```sh
npm install ./limiui-1.0.1.tgz
npm ls limiui react react-dom
```

确认项目中解析出预期版本，执行应用原有的类型检查、测试和生产构建。模板与源码示例已经复制到项目中，更新依赖不会自动合并这些文件。对照上游示例逐项合并本地修改。

## 更早版本的注意事项

- 从 0.19 升级，检查按需加载示例所需的 `site/assets/`，同时验证下拉菜单与日历按 Esc 后的焦点恢复。
- 从 0.18 或更早版本升级，默认仍为简体中文。英文应用应同时设置 `LimiProvider` 和 `lang`，将业务文案与稳定标识分开。参见[国际化](customization.md)。
- 旧列表式附件可在 `AIComposer` 上指定 `attachmentLayout="list"`。默认图块模式复用相同的上传队列。

## 验收与回退

检查表单提交、按钮加载、键盘焦点、主题切换和窄屏英文排版。使用流式消息时验证停止和重试。若需要回退，恢复之前的应用清单、锁文件、压缩包和改过的业务代码，在干净副本中运行 `npm ci` 并重新构建。

## 版本约定

升级前先查阅更新记录，确认依赖范围、接口变更和迁移步骤。公开发布以维护者发布记录为准。
