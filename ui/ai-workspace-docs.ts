import { siteText } from './language';
export const aiWorkspaceDocs = {
  'message-list': {
    name: 'MessageList',
    title: '消息列表',
    description: '滚动区铺满容器，消息列独立限宽并居中。向上阅读时暂停跟随，点击向下箭头回到最新消息。',
    props: [
      ['children', 'ReactNode', siteText("按时间顺序排列的消息，建议为每条消息设置稳定的 key。", "Messages in chronological order. Use stable keys.")],
      ['maxHeight', 'number | string', siteText("默认 440px，支持视口单位。列表较短时随内容收缩。", "Defaults to 440px. Supports viewport units and shrinks for short conversations.")],
      ['contentMaxWidth', 'number | string', siteText("只限制消息列的最大宽度。可与输入框共用 640px 等宽度，滚动条始终留在容器边缘。省略时填满两侧留白之间的空间。", "Maximum message column width. Match the composer width while keeping scroll space.")],
      ['busy', 'boolean', siteText("有未完成的消息时传 true，避免辅助技术逐字播报。", "Set true during streaming to prevent character-by-character announcements.")],
      ['followKey', 'number | string', siteText("切换会话或主动发送时改变此值可回到末尾。接收同一条回答的增量时保持不变。", "Change on chat switch or send to jump to the end. Keep stable during streaming.")],
      ['label', 'string', siteText("日志的无障碍名称，默认为「对话记录」。", "Accessible name of the conversation log.")],
    ],
  },
  'permission-picker': {
    name: 'PermissionPicker',
    title: '会话权限',
    description: '选择助手在当前会话中的访问范围。完全访问需要二次确认。实际授权与工具执行由应用控制，示例不会改变设备权限。',
    props: [
      ['value', "'read-only' | 'workspace' | 'full-access'", siteText("当前权限，分别对应只读、工作区和完全访问。", "Current permission level for read-only, workspace or full access.")],
      ['onChange', '(mode: PermissionMode) => void', siteText("提交新的权限偏好。切换到完全访问时，取消或按 Esc 将保留原值。", "Receives a new preference. Canceling full access or pressing Escape keeps the previous value.")],
      ['allowFullAccess', 'boolean', siteText("默认关闭，仅在宿主明确支持完全访问时打开。", "Off by default. Only enable when the host supports full access.")],
      ['label / disabled / className', 'string / boolean / string', siteText("读屏标签、禁用状态和额外样式。", "Accessible label, disabled state and additional styles.")],
    ],
  },
  'reasoning-picker': {
    name: 'ReasoningPicker',
    title: '推理强度',
    description: '拖动或用方向键调节强度，观察轨道底色、粒子密度与亮度随强度变化。点击模型名切换可用档位，右上角恢复默认值。',
    props: [
      ['value', "'low' | 'medium' | 'high' | 'xhigh'", siteText("当前档位，分别对应低、中、高和极高。", "Current level from low through extra high.")],
      ['onChange', '(effort: ReasoningEffort) => void', siteText("选定后返回档位，将值交给模型请求适配层。", "Receives the chosen level. Pass it to the model adapter.")],
      ['variant', "'popover' | 'inline'", siteText("默认将模型和档位合并为一个按钮，点击展开浮层。inline 直接展示滑块面板。", "Combines model and level in a popup trigger by default. Use inline to show the slider directly.")],
      ['defaultEffort', 'ReasoningEffort', siteText("重置目标默认为中。模型不支持时取可用的最低档。", "Reset to medium or the lowest supported level if medium is unavailable.")],
      ['modelPicker', '{ items, value, onChange }', siteText("在档位下方显示模型切换入口。AIComposer 自动传入模型配置。", "Allow model selection below the level. AIComposer provides its model configuration.")],
      ['efforts', 'readonly ReasoningEffort[]', siteText("省略可见全部四档。根据当前模型传入子集，切换模型时同步更新 value。传空数组时禁用。", "All four levels by default. Provide a supported subset and update value when switching models.")],
      ['label / disabled / className', 'string / boolean / string', siteText("读屏标签、禁用状态和额外样式。", "Accessible label, disabled state and additional styles.")],
    ],
  },
  'model-picker': {
    name: 'ModelPicker',
    title: '模型选择',
    description: '切换对话模型。方向键浏览可用选项，回车确认，Esc 取消。可放在消息输入框底部。',
    props: [
      ['variant', "'list' | 'segmented'", siteText("默认下拉列表，少量模型可用分段版。", "Defaults to a dropdown. Use segments for a short list.")],
      ['items[].badge / badgeTone', "string / BadgeProps['tone']", siteText("「推荐」自动使用白字橙底。其他语言可指定 badgeTone 为 recommended，切换模型时标签配色保持不变。", "The Chinese recommendation label uses white on orange automatically. For other languages set badgeTone to recommended.")],
      ['items', 'readonly ModelOption[]', siteText("提供唯一的 id、名称 name，可选 description、icon 和 disabled。", "A unique id and name, with optional description, icon and other metadata.")],
      ['value', 'string', siteText("当前模型的 id。未匹配时显示 label。", "Selected model ID. Falls back to label if unmatched.")],
      ['onChange', '(id: string) => void', siteText("仅在选择不同的可用模型时触发。", "Fires only when choosing a different enabled model.")],
      ['label', 'string', siteText("无障碍名称，默认「选择模型」。", "Accessible name of the model picker.")],
      ['disabled', 'boolean', siteText("不可切换时禁用，全部模型不可用时自动禁用。", "Disable switching. Also disabled when all models are unavailable.")],
    ],
  },
  'context-usage': {
    name: 'ContextUsage',
    title: '上下文用量',
    description: '拖动滑条模拟用量变化，达到上限时圆环变红。点击带箭头的读数查看输入、输出和预估费用，也可用 Enter 或空格键展开和收起。',
    props: [
      ["inputTokens / outputTokens / estimatedCost","number / number / string",siteText("展开显示明细。费用由业务侧格式化，未提供时隐藏。", "Show details on expansion. Pass formatted cost or omit it to hide.")],
      ['used / limit', 'number', siteText("传入已用和上限词元数。超限时保留真实读数，圆环停在 100%。上限无效时显示未知。", "Token usage and limit. The ring stops at 100% while retaining the actual count.")],
      ['compact', 'boolean', siteText("只显示百分比，悬停可查看具体读数。", "Show the percentage alone. Hover for exact counts.")],
      ['label', 'string', siteText("无障碍名称，默认「上下文用量」。", "Accessible name for context usage.")],
    ],
  },
  'message-quote': {
    name: 'MessageQuote',
    title: '引用消息',
    description: '在追问时标明选中的原文。可以跳回原消息，也可以取消引用。',
    props: [
      ['text', 'string', siteText("被引用的消息，单行显示。", "Single-line excerpt of the quoted message.")],
      ['label', 'string', siteText("引用标题，默认为「引用消息」。", "Heading for the quote.")],
      ['onJump', '() => void', siteText("提供后可点击引用，定位逻辑由应用处理。", "Make the quote interactive. Handle navigation in the application.")],
      ['onRemove', '() => void', siteText("提供后显示取消引用按钮。", "Adds a cancel quote button.")],
    ],
  },
  artifact: {
    name: 'Artifact',
    title: '生成结果预览',
    description: '在同一张卡片中预览生成结果、检查源码和下载文件。源码按纯文本展示。',
    props: [
      ['title', 'string', siteText("结果名称或文件名。", "Result name or filename.")],
      ['code / language', 'string', siteText("源码必填，可选语言。通过 CodeBlock 展示与复制。", "Required source and optional language. CodeBlock handles display and copying.")],
      ['preview', 'ReactNode', siteText("由应用构建的可信预览，组件不执行生成的代码。省略时只显示源码。", "Trusted preview rendered by the app. Generated code is never executed by this component. Omit for source only.")],
      ['onDownload', '() => void', siteText("提供后显示下载按钮，由应用决定文件名、格式和下载方式。", "Show the download action. The parent chooses the filename, format and download method.")],
    ],
  },
} as const;
