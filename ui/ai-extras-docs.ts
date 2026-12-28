import { siteText } from './language';
export const aiExtrasDocs = {
  welcome: {
    name: 'Welcome',
    title: '对话欢迎',
    description: '用一句话邀请用户开始对话。选择一个开场白，编辑后即可复制。',
    props: [
      ['title', 'string', siteText("必填。欢迎标题，同时用作区域的无障碍名称。", "Required welcome title and accessible region name.")],
      ['heading', "'h1' | 'h2' | 'h3'", siteText("默认 h2。作为独立会话页的主标题时用 h1。", "Defaults to h2. Use h1 on a standalone chat page.")],
      ['description', 'ReactNode', siteText("建议用一句简短的引导语。长文案会自动平衡分行。", "A short prompt works best. Longer text wraps automatically.")],
      ['icon', 'ReactNode', siteText("默认是 Limi 悬浮助手，入场时侧头、眨眼并弹出问候气泡。传 null 隐藏，或传入自己的图像。", "Defaults to the animated Limi assistant with a greeting bubble.")],
      ['children', 'ReactNode', siteText("可放入 Prompts 或 Sender。示例用 Prompts 打开编辑框，选择操作不会自动发送消息。", "Place Prompts or Sender here for a quick way to begin.")],
      ['className', 'string', siteText("根元素的附加样式类。", "Additional class on the root element.")],
    ],
  },
  suggestion: {
    name: 'Suggestion',
    title: '建议追问',
    description: '在回答下方提供后续问题。选择后可填入消息输入框，保留编辑机会。',
    props: [
      ['items', 'readonly string[]', siteText("必填。按顺序显示的追问，空列表时隐藏组件。", "Required ordered follow-ups. An empty list hides the component.")],
      ['onSelect', '(value: string) => void', siteText("必填。返回所选问题的完整文本。", "Required handler receiving the full selected question.")],
      ['className', 'string', siteText("根元素的附加样式类。", "Additional class on the root element.")],
    ],
  },
  'message-actions': {
    name: 'MessageActions',
    title: '消息操作',
    description: '复制消息、重新生成或编辑内容。支持组合评价与版本切换。',
    props: [
      ['text', 'string', siteText("必填。写入剪贴板的纯文本。空字符串时禁用复制，浏览器拒绝写入时提示失败。", "Required plain text for the clipboard. An empty string disables copying.")],
      ['onRetry', '() => void', siteText("提供后显示重新生成按钮。", "Adds a regenerate button.")],
      ['onEdit', '() => void', siteText("提供后显示编辑按钮。编辑界面由调用方控制。", "Adds an edit button. The app owns the edit view.")],
      ['children', 'ReactNode', siteText("追加操作，例如 Feedback 或 MessageBranch。", "Additional actions such as Feedback or MessageBranch.")],
      ['className', 'string', siteText("根元素的附加样式类。", "Additional class on the root element.")],
    ],
  },
  feedback: {
    name: 'Feedback',
    title: '回答评价',
    description: '评价回答是否有帮助。再次选择同一项可撤回评价。',
    props: [
      ['value', "'up' | 'down' | null", siteText("受控值。null 表示未评价。", "Controlled rating. Use null for no rating.")],
      ['defaultValue', "'up' | 'down' | null", siteText("非受控初始值，默认 null。", "Initial rating in uncontrolled mode. Defaults to null.")],
      ['onChange', "(value: 'up' | 'down' | null) => void", siteText("返回最新评价，撤回时返回 null。", "Receives the latest rating or null when withdrawn.")],
      ['disabled', 'boolean', siteText("禁用两项操作并保留当前评价。", "Disable both actions while keeping the current rating.")],
      ['className', 'string', siteText("根元素的附加样式类。", "Additional class on the root element.")],
    ],
  },
  'message-branch': {
    name: 'MessageBranch',
    title: '回答版本',
    description: '在同一条消息的多次生成结果间切换，首尾自动禁用越界操作。',
    props: [
      ['current', 'number', siteText("必填。当前版本号，从 1 开始。", "Required version number, starting at one.")],
      ['total', 'number', siteText("必填。版本总数，为 0 时两个方向均禁用。", "Required total versions. Zero disables both directions.")],
      ['onChange', '(current: number) => void', siteText("必填。返回目标版本号，由外部更新 current 和回答正文。", "Receives the requested version. Update current and the answer together. Required.")],
      ['className', 'string', siteText("根元素的附加样式类。", "Additional class on the root element.")],
    ],
  },
  'file-card': {
    name: 'FileCard',
    title: '文件卡片',
    description: '点击卡片预览文件摘要，右侧的「×」单独移除附件。模拟上传失败后，可以重试并查看进度。',
    props: [
      ['name', 'string', siteText("必填。按扩展名匹配文档图标，文件名超长时省略显示。", "Required filename. Determines the icon by extension. Long names are truncated.")],
      ['mimeType', 'string', siteText("扩展名缺失或未知时用于匹配图标，如 application/pdf。", "MIME fallback for missing or unknown extensions, such as application/pdf.")],
      ['size', 'number', siteText("文件字节数。就绪后自动换算显示单位。", "Size in bytes. Formatted when the file is ready.")],
      ['status', "'waiting' | 'ready' | 'uploading' | 'error'", siteText("默认 ready。显示等待、打开、进度或失败提示。", "Defaults to ready. Displays queue, open, progress or failure states.")],
      ['progress', 'number', siteText("上传百分比，范围 0 到 100。省略时显示未知进度。", "Percentage from 0 to 100. Omit for indeterminate progress.")],
      ['onOpen', '() => void', siteText("文件就绪后，点击移除按钮以外的卡片区域触发。省略时不显示整卡悬停反馈。", "Opens a ready file when clicking the card outside the remove action. Omit to disable card hover feedback.")],
      ['onRetry', '() => void', siteText("上传失败时提供重新上传按钮。", "Adds a retry action for failed uploads.")],
      ['onRemove', '() => void', siteText("提供后各状态均显示移除按钮。", "Adds a remove action in every state.")],
      ['className', 'string', siteText("根元素的附加样式类。", "Additional class on the root element.")],
    ],
  },
} as const;
