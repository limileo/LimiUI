# 主题与国际化

[返回首页](../README.zh-CN.md) · [English](customization.en.md)

## 从一套可运行的主题开始

按[接入指南](getting-started.md)生成示例。打开 [theme.css](examples/theme.css)，修改按钮半径，选一个日期再提交，观察预览中的日期链接色。切换主题，确认文字、背景和选中项仍清晰。

- 在应用样式之后加载自己的覆盖文件。用 `--limi-brand-600` 设置浅色链接的品牌色，深色下在 `:root[data-theme="dark"]` 单独设置 `--limi-link`。选中项使用 `--limi-highlight` 和 `--limi-on-highlight`。
- `--limi-radius-action` 控制按钮半径，`--limi-radius-control`、`--limi-radius-card`、`--limi-radius-table` 分别控制输入控件、卡片和表格。连续圆角由组件处理。
- `--limi-font-sans` 设置字体栈。建议在带 `lang` 的根元素声明覆盖，确保依赖该变量的字阶一起计算。使用 `font: var(--limi-font-body)` 继承对应语言的行高。
- 通过 `document.documentElement.dataset.theme` 切换 `dark` 和 `light`。页面背景与文字分别使用 `--limi-page` 和 `--limi-fg`。容器设置 `data-motion="reduced"` 可以单独预览减少动效的状态。

[设计变量源码](../src/components/ui/theme.css) 包含实际选择器。安装包中的 `limiui/tokens.json` 可用于查阅浅色基础值、深色覆盖、语义变量和语言字阶。

## 切换语言，保留用户输入

[示例页面](examples/Demo.jsx) 将语言放在最外层，表单状态放在稳定的子组件里。`LimiProvider` 切换组件默认值和无障碍名称。`lang` 控制字阶与行高。业务标题和选项由应用提供，用户写入的内容保留原样。

```tsx
import { DatePicker, LimiProvider, useLimiLocale, type LimiLocale } from 'limiui';

function Field() {
  const { localize } = useLimiLocale();
  return <DatePicker aria-label={localize('截止日期', 'Due date')} />;
}

export function DueDate({ locale }: { locale: LimiLocale }) {
  return (
    <section lang={locale}>
      <LimiProvider locale={locale}
        messages={locale === 'en-US' ? { '选择日期': 'Pick a deadline' } : undefined}>
        <Field />
      </LimiProvider>
    </section>
  );
}
```

默认值为 `zh-CN`。切换到 `en-US` 时上例只替换一个占位符。自定义文案以[内置文案表](../src/components/ui/messages.ts)中的中文原文为键，保留 `{0}` 等参数。子 Provider 未传语言时继承父级语言，局部字典需要显式传入。

## 验收

服务端和客户端首屏使用同一语言，再读取浏览器偏好。避免把语言设为表单的 React key，否则切换时会重置草稿。检查 320px 宽度下的长按钮、加载图标、弹层、错误文案和读屏名称。用键盘打开日期选择器，切换月份后按 Esc，焦点应回到触发器。
