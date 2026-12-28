# 组件选择与交互验收

[返回首页](../README.zh-CN.md) · [English](patterns.en.md)

## 找到正确的入口

启动[本地文档](http://127.0.0.1:3101/components?lang=zh)，搜索组件名。详情页的 API 表列出属性、类型和用途。选择「代码」中的「独立安装」复制含公共导入的示例。仓库源码使用内部别名，实际项目请使用 `limiui`。

| 要解决的问题 | 选择 | 验收重点 |
| --- | --- | --- |
| 收集项目名称 | [InputGroup](../ui/examples/input-group.tsx) | 标签始终可见，错误与字段相邻，重试不丢输入 |
| 选择发布日期 | [DatePicker](../ui/examples/date-picker.tsx) | 方向键移动、回车选择、Esc 取消，关闭后焦点回到触发器 |
| 在少数视图间切换 | [SegmentedControl](../ui/examples/segmented-control.tsx) | 选项使用稳定值，切换语言后选择保留 |
| 从长列表选择一项 | [Select](../ui/examples/select.tsx) | 检查禁用项、键盘选中和面板边界 |
| 折叠项目导航 | [SidebarLayout](../ui/examples/sidebar-layout.tsx) | 折叠按钮留在侧栏内，窄屏抽屉可用 Esc 关闭 |
| 对比时间序列 | [LineChart](../ui/examples/line-chart.tsx) | `labels` 与各组 `values` 按下标对齐，为图形提供可读名称与单位 |
| 处理空、忙、失败 | [Empty](../ui/examples/empty.tsx)、[Spinner](../ui/examples/spinner.tsx)、[Alert](../ui/examples/alert.tsx) | 空结果给下一步，加载时说明对象，失败后提供恢复方式 |

## 让表单拥有明确状态

日期的 `value`、`min`、`max` 使用 `YYYY-MM-DD`，空字符串表示没有选择。受控输入需要在 `onChange` 中更新状态。只提供初始值可用 `defaultValue`。`Button` 的默认类型是 `button`，提交表单时显式传入 `type="submit"`。

```tsx
import { useState } from 'react';
import { Button, InputGroup, useLimiLocale } from 'limiui';

export function Project({ save }: { save: (name: string) => Promise<void> }) {
  const { localize } = useLimiLocale();
  const [name, setName] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'saved' | 'failed'>('idle');
  const busy = state === 'busy';
  return (
    <form style={{ display: 'grid', gap: 12 }} onSubmit={async event => {
      event.preventDefault();
      if (busy || !name.trim()) return;
      setState('busy');
      try {
        await save(name.trim());
        setState('saved');
      } catch {
        setState('failed');
      }
    }}>
      <InputGroup label={localize('项目名称', 'Project name')} required value={name}
        disabled={busy} onChange={event => { setName(event.target.value); setState('idle'); }} />
      <Button type="submit" loading={busy} disabled={!name.trim()}>
        {localize('保存', 'Save')}
      </Button>
      <div role="status">
        {state === 'saved' && localize('已保存', 'Saved')}
        {state === 'failed' && localize('保存失败，请重试。', 'Could not save. Try again.')}
      </div>
    </form>
  );
}
```

用 `save={async () => {}}` 体验成功，用 `save={async () => { throw Error() }}` 体验失败。失败后原文保留，可以重试。反馈与按钮之间保持 12px，避免状态文字紧贴控件。

## 拆分复杂页面

- 只有消息发送时使用 [Sender](../ui/examples/sender.tsx)。加入工作区、附件队列或推理选择时使用 [AIComposer](../ui/blocks/composer.tsx)。[服务接入指南](model.md)说明请求、停止与权限的归属。
- 在 [组合模块](http://127.0.0.1:3101/blocks?lang=zh) 中，10 个模块可按名称导入。对话助手、筛选表格、表单校验、偏好设置为可复制源码。
- 预览交互时检查快速反向切换、键盘操作、浅色与深色主题、减少动态效果。用实际读屏工具复核名称、错误和结果播报，图标按钮需要明确的可访问名称。
