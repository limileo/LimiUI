import { siteText } from './language';
export const feedbackDocs = {
  avatar: {
    name: 'Avatar', title: '头像', description: '显示用户或团队的头像。图片加载失败时，自动显示姓名首字或自定义图标。',
    props: [
      ['name', 'string', siteText("必填。用于辅助技术朗读和生成默认首字。", "Required for screen readers and fallback initials.")],
      ['src', 'string', siteText("头像图片地址。图片居中裁切为圆形，缺图或加载失败时显示替代内容。", "Image URL. Cropped to a centered circle with a fallback on load failure.")],
      ['fallback', 'ReactNode', siteText("缺少图片时的替代内容。默认取前两个词的首字。", "Content shown without an image. Defaults to initials from the first two words.")],
      ['size', 'number', siteText("头像直径，默认 36px。", "Diameter in pixels. Defaults to 36.")],
    ],
  },
  alert: {
    name: 'Alert', title: '警告提示', description: '在相关内容附近说明当前状态，适合展示需要保留的提醒和错误。',
    props: [
      ["variant / retryLabel","inline | card / string",siteText("短错误就地展示，卡片可带标题。自定义重试文案。", "Display short errors inline or add a card title. Customize the retry label.")],
      ["onRetry / retrying","() => void / boolean",siteText("保留已有内容。重试期间传入 true 禁止重复操作。", "Keep existing content and set true while retrying to prevent duplicate requests.")],
      ['tone', "'info' | 'success' | 'warning' | 'danger'", siteText("默认 info。信息用蓝色，成功用绿色，警告用琥珀色，错误用红色。文字与图标同色系，danger 会即时向屏幕阅读器报告错误。", "Defaults to info. Blue for information, green for success, amber for warnings and red for errors.")],
      ['title', 'ReactNode', siteText("可选的提示标题。", "Optional alert heading.")],
      ['children', 'ReactNode', siteText("提示正文。", "Alert body.")],
      ['onClose', '() => void', siteText("传入时显示关闭按钮。由调用方更新可见状态。", "Adds a dismiss button. Update visibility in the parent.")],
      ['closeLabel', 'string', siteText("关闭按钮的无障碍名称，默认「关闭」。", "Accessible name of the close button.")],
    ],
  },
  progress: {
    name: 'Progress', title: '进度条', description: '展示可量化任务的完成比例。调整进度时会同步更新辅助技术读数。',
    props: [
      ['label', 'string', siteText("必填。任务名称，同时作为进度条的无障碍名称。", "Required task name. Also labels the progress bar.")],
      ['value', 'number', siteText("必填。已完成的数量，限制在 0 至 max 之间。", "Completed amount, clamped between 0 and max. Required.")],
      ['max', 'number', siteText("任务总量，默认 100。", "Total amount. Defaults to 100.")],
      ['showValue', 'boolean', siteText("是否在右侧显示百分比，默认 true。", "Show the percentage on the right. Defaults to true.")],
    ],
  },
  skeleton: {
    name: 'Skeleton', title: '骨架屏', description: '在内容加载时预留头像、文字和图片的位置，减少页面跳动。',
    props: [
      ['width', 'number | string', siteText("宽度，默认 100%。圆形默认 2.5rem。", "Width. Defaults to 100% or 2.5rem for a circle.")],
      ['height', 'number | string', siteText("高度，默认 1em。圆形默认与宽度相同。", "Height. Defaults to 1em or the width of a circle.")],
      ['circle', 'boolean', siteText("是否显示为圆形，默认 false。组合多个占位时，在父容器说明加载状态。", "Render a circle. Defaults to false. Group related placeholders in one container.")],
    ],
  },
  spinner: {
    name: 'Spinner', title: '加载指示', description: '在等待时间无法预估时提示操作仍在进行。开启减少动态效果后停止旋转。',
    props: [
      ['size', 'number', siteText("图标直径，默认 20px。", "Icon diameter in pixels. Defaults to 20.")],
      ['label', 'string', siteText("辅助技术朗读的状态说明，默认「加载中」。", "Status announced to screen readers.")],
      ['style', 'CSSProperties', siteText("默认继承文字颜色。独立提示可将 color 设为 var(--limi-ai-running)，深浅主题下自动切换灰度。", "Inherits text color. Set color for an independent indicator.")],
    ],
  },
  empty: {
    name: 'Empty', title: '空状态', description: '用插画和简短说明表达当前状态。可直接选择场景，按需添加创建、清除筛选或重试等操作。',
    props: [
      ['scene', 'IllustrationName', siteText("插画及文案预设。默认 inbox。", "Illustration and text preset. Defaults to inbox.")],
      ['size', "'sm' | 'md' | 'lg'", siteText("插画宽度为 98、168 或 224px，默认 md。", "Illustration width of 98, 168 or 224px. Defaults to md.")],
      ['animated', 'boolean', siteText("默认开启一次微动效，遵循系统和容器的减少动态效果偏好。", "Plays once by default and respects reduced motion settings.")],
      ['title', 'ReactNode', siteText("覆盖场景标题。仅传标题时保持原有用法，不附加预设说明。", "Replace the title. A title alone does not add a preset description.")],
      ['description', 'ReactNode', siteText("覆盖补充说明，传 null 隐藏。", "Replace the description or pass null to hide it.")],
      ['icon', 'ReactNode', siteText("替换默认插画。传入 null 隐藏插画。", "Replace the illustration or pass null to hide it.")],
      ['children', 'ReactNode', siteText("可选操作，例如创建项目或清除筛选。", "Optional action such as creating a project or clearing filters.")],
    ],
  },
  illustration: {
    name: 'Illustration', title: '场景插画', description: '悬浮助手通过视线与侧倾传达状态。支持独立展示、场景道具、深浅主题和静态模式。',
    props: [
      ['name', "IllustrationName | 'assistant'", siteText("默认 assistant，显示无道具的助手。Illustration.scenes 提供空状态的场景名与预设文案。", "Defaults to assistant, a neutral character without props.")],
      ['size', 'number', siteText("宽度以 px 为单位，默认 168。按 7 ∶ 5 等比缩放。", "Width in pixels. Defaults to 168 with a 7 to 5 aspect ratio.")],
      ['animated', 'boolean', siteText("默认在挂载或更换场景时播放一次。传 false 关闭。", "Plays once on mount or scene changes. Set false to disable.")],
      ['aria-label', 'string', siteText("有独立含义时提供替代文本。与文字并列时默认为装饰，避免重复朗读。", "Provide alt text for meaningful illustrations. Decorative by default beside text.")],
    ],
  },
  tooltip: {
    name: 'Tooltip', title: '文字提示', description: '鼠标悬停或键盘聚焦时显示简短说明，按 Esc 隐藏。',
    props: [
      ['content', 'ReactNode', siteText("必填。请使用简短的非交互内容。", "Required. Use short, non-interactive content.")],
      ['children', 'ReactElement', siteText("单个可聚焦元素，需要透传 aria-describedby。", "One focusable child that forwards aria-describedby.")],
      ['side', "'top' | 'bottom'", siteText("提示所在方向，默认 top。请在容器内预留显示空间。", "Placement. Defaults to top. Reserve space for the tooltip.")],
    ],
  },
  toast: {
    name: 'Toast', title: '轻提示', description: '在页面底部短暂确认操作结果。悬停或聚焦时暂停关闭，移开后重新计时。',
    props: [
      ['open', 'boolean', siteText("必填。由调用方控制显示状态。", "Required visibility state, controlled by the parent.")],
      ['onClose', '() => void', siteText("必填。计时结束或用户关闭时调用，请将 open 设为 false。", "Required handler. Set open to false on timeout or dismissal.")],
      ['children', 'ReactNode', siteText("简短的操作结果。", "Brief action result.")],
      ['tone', "'info' | 'success' | 'warning' | 'danger'", siteText("默认 info。danger 用于需要立即报告的错误。", "Defaults to info. Use danger for urgent errors.")],
      ['duration', 'number', siteText("自动关闭时间，单位毫秒。默认 3500，设为 0 可关闭计时。", "Delay in milliseconds before dismissal. Defaults to 3500. Use 0 to disable the timer.")],
      ['closeLabel', 'string', siteText("关闭按钮的无障碍名称，默认「关闭」。", "Accessible name of the close button.")],
    ],
  },
} as const;
