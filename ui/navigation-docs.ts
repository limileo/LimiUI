import { siteText } from './language';
export const navigationDocs = {
  breadcrumb: {
    name: 'Breadcrumb',
    title: '面包屑',
    description: '显示当前页面在项目中的位置。点击上级名称可以返回对应层级。',
    props: [
      ['items', '{ label: ReactNode; href?: string }[]', siteText("按路径顺序排列。最后一项为当前页，始终显示为文本。", "Ordered path. The last entry is the current page and renders as text.")],
      ['separator', 'ReactNode', siteText("相邻层级间的分隔符，默认为 /。", "Separator between levels. Defaults to /.")],
      ['onSelect', '(index: number) => void', siteText("点击未指定 href 的上级节点时触发，序号从 0 开始。指定 href 时使用原生链接。", "Receives the zero-based index of an ancestor without an href. Links navigate normally.")],
      ['aria-label', 'string', siteText("导航区域的无障碍名称，默认为「面包屑」。", "Accessible name of the breadcrumb navigation.")],
    ],
  },
  tabs: {
    name: 'Tabs',
    title: '标签页',
    description: '在同一页面切换相关内容，保留各面板内部状态。支持左右方向键和 Home、End 键。',
    props: [
      ['items', '{ value: string; label: ReactNode; content: ReactNode; disabled?: boolean }[]', siteText("每项包含唯一标识、标签和内容。键盘切换时跳过禁用项。", "Each tab has a unique ID, label and content. Keyboard navigation skips disabled tabs.")],
      ['label', 'string', siteText("标签组的无障碍名称。", "Accessible name of the tab list.")],
      ['value', 'string', siteText("受控模式下的当前项标识。", "Selected tab ID in controlled mode.")],
      ['defaultValue', 'string', siteText("非受控模式下的初始项，默认选中首个可用项。", "Initial tab ID. Defaults to the first enabled tab.")],
      ['onChange', '(value: string) => void', siteText("切换时返回新选中项的标识。", "Receives the new tab ID.")],
    ],
  },
  pagination: {
    name: 'Pagination',
    title: '分页',
    description: '分批浏览表格或列表。页数较多时自动折叠中间页，保留首页和尾页入口。',
    props: [
      ['count', 'number', siteText("总页数。小于 1 或非整数时不显示。", "Total pages. Hidden for non-integers or values below one.")],
      ['page', 'number', siteText("当前页码，从 1 开始。", "Current page, starting at one.")],
      ['onChange', '(page: number) => void', siteText("返回目标页码，由外部更新页码和内容。", "Receives the target page. Update the page and its contents in the parent.")],
      ['disabled', 'boolean', siteText("禁用全部分页按钮，默认关闭。", "Disables all page controls. Off by default.")],
      ['previousLabel / nextLabel', 'string', siteText("前后翻页按钮的无障碍名称，默认为「上一页」和「下一页」。", "Accessible names for the previous and next buttons.")],
    ],
  },
  accordion: {
    name: 'Accordion',
    title: '折叠面板',
    description: '按需展开详细说明。一次展开一项，再次点击当前标题即可收起。',
    props: [
      ['items', '{ value: string; label: ReactNode; content: ReactNode; disabled?: boolean }[]', siteText("每项包含唯一标识、面板标题和内容，可单独禁用。", "Each panel has a unique ID, title and content. Panels can be disabled individually.")],
      ['value', 'string | null', siteText("受控模式下展开项的标识，传 null 全部收起。", "Open panel ID in controlled mode. Use null to close all panels.")],
      ['defaultValue', 'string | null', siteText("非受控模式下初始展开的项，默认全部收起。", "Initially open panel. All panels start closed by default.")],
      ['onChange', '(value: string | null) => void', siteText("展开时返回对应标识，收起时返回 null。", "Receives the expanded ID or null when closed.")],
    ],
  },
  separator: {
    name: 'Separator',
    title: '分隔线',
    description: '在相邻内容之间建立视觉分组。横线跟随容器宽度，竖线在弹性布局中随同排内容拉伸。',
    props: [
      ['orientation', "'horizontal' | 'vertical'", siteText("方向，默认为 horizontal。", "Orientation. Defaults to horizontal.")],
      ['decorative', 'boolean', siteText("纯装饰用途时设为 true，默认保留分隔符语义。", "Set true for a decorative divider. Otherwise retains separator semantics.")],
      ['className', 'string', siteText("自定义间距、长度或颜色。", "Override spacing, length or color.")],
    ],
  },
  steps: {
    name: 'Steps',
    title: '步骤条',
    description: '展示多步任务的进度。已完成的步骤显示勾选标记，当前步骤高亮。',
    props: [
      ["details","ReactNode[]",siteText("与步骤顺序一一对应，显示实际处理数量或状态。", "Status or count for each step, in order.")],
      ['items', 'ReactNode[]', siteText("按顺序提供步骤标题。", "Ordered step titles.")],
      ['current', 'number', siteText("当前步骤的序号，从 0 开始。传入步骤总数时显示全部完成。", "Zero-based current step. Use the step count to mark all steps complete.")],
      ['onChange', '(index: number) => void', siteText("提供回调后允许点击切换步骤，默认只展示进度。", "Provide a handler to enable step navigation.")],
      ['aria-label', 'string', siteText("步骤列表的无障碍名称，默认为「步骤」。", "Accessible name of the step list.")],
    ],
  },
} as const;
