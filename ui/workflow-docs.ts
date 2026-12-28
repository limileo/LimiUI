import { siteText } from './language';
export const workflowDocs = {
  'agent-plan': {
    name: 'AgentPlan',
    title: '执行计划',
    description: '勾选任务并调整顺序。前置任务缺失时阻止运行，适合工具调用前的确认。',
    props: [
      [
        'items',
        'PlanStep[]',
        siteText("按顺序提供唯一 id、title 和 selected。required 表示必选，dependsOn 列出必须先完成的步骤 ID。", "Ordered items with unique id, title and selected fields. Mark mandatory items as required."),
      ],
      ['onChange', '(steps: PlanStep[]) => void', siteText("勾选或换序时返回完整计划。", "Receives the full plan after selection or reordering.")],
      ['onRun', '(steps: PlanStep[]) => void', siteText("只提交选中和必选项。访问外部资源还需单独授权。", "Submits selected and required items only. External access requires separate authorization.")],
      ['disabled / compact', 'boolean', siteText("运行中可锁定计划。侧栏使用紧凑版。", "Lock the plan while running. Use compact mode in a sidebar.")],
    ],
  },
  'inline-edit': {
    name: 'InlineEdit',
    title: '选区改写',
    description: '选中一句话，预览精简或润色后的差异。接受后只替换选区，按 Esc 丢弃预览。',
    props: [
      [
        'value / onChange',
        'string / (text, reason) => void',
        siteText("reason 为 input 或 accept，可在接受改写前保存上一版。编辑会取消上一条请求。", "The reason is input or accept. Use it to track accepted revisions."),
      ],
      [
        'onRewrite',
        '(text, action, signal) => string | Promise<string>',
        siteText("传入选区、改写方式和 AbortSignal。示例只替换本地词组。", "Receives the selection, rewrite instruction and AbortSignal. The demo edits a local draft."),
      ],
      ['actions', 'string[]', siteText("默认精简和润色。", "Defaults to shortening and polishing.")],
      ['label / placeholder / rows', 'string / string / number', siteText("输入区的可访问名称、占位和可见行数。", "Accessible name, placeholder and visible rows of the editor.")],
    ],
  },
  'diff-view': {
    name: 'DiffView',
    title: '差异审阅',
    description: '逐个审阅文稿与代码改动。用文字标记和增删符号区分变更，支持重新审阅。',
    props: [
      [
        'files',
        'DiffFile[]',
        siteText("每项含 id、name、before、after。mode 设为 text 时按文字比较，lines 时按行比较。", "Provide id, name, before and after for each file. Set mode for the comparison layout."),
      ],
      ['files[].decision', 'accept | reject', siteText("受控决定。未设置时待审阅。", "Controlled decisions. Files start pending.")],
      ['onDecision', '(id, decision) => void', siteText("按文件接受、拒绝或 reset 撤销决定。省略时只读。", "Accept, reject or reset a decision per file. Omit for read-only mode.")],
      ['compact', 'boolean', siteText("减少内部留白。", "Reduces inner padding.")],
    ],
  },
  'voice-input': {
    name: 'VoiceInput',
    title: '语音输入',
    description: '选择图标、胶囊按钮或面板开始录音。图标式录音时展开音量波形和计时，点击对勾结束并试听。',
    props: [
      [
        'variant',
        "'panel' | 'button' | 'icon'",
        siteText("默认 panel。icon 用于紧凑输入栏，button 使用胶囊按钮，录音中显示实时声波和时长。结束后展开试听面板。", "Defaults to panel. Use icon inside a composer or button for a standalone trigger."),
      ],
      ['buttonLabel', 'string', siteText("按钮式的待机文案，默认「点击说话」。", "Idle label for the button variant.")],
      ['onActiveChange', '(active: boolean) => void', siteText("等待授权、录音和校对期间为 true，取消或确认后恢复 false。", "True while requesting permission, recording or reviewing. Resets on cancel or confirm.")],
      ['maxLength', 'number', siteText("可确认的文字长度上限，超限可继续校对。", "Maximum accepted text length. Longer text stays editable.")],
      ['maxSeconds', 'number', siteText("单次录音上限，默认 120 秒。需浏览器支持录音及安全上下文。", "Time limit per recording. Defaults to 120 seconds. Requires browser recording support and a secure context.")],
      ['onRecord', '(audio: Blob) => void', siteText("录音完成后提供音频。组件不会主动上传。", "Receives the recorded audio. Uploading is up to the application.")],
      [
        'transcribe',
        '(audio, signal) => Promise<string>',
        siteText("接入转写服务。丢弃时中止请求，未接入时提供手动输入。", "Connect a transcription service. Discard aborts the request. Without a service the user can enter text manually."),
      ],
      ['onConfirm', '(text: string) => void', siteText("仅点击使用文字时返回非空草稿。", "Receives a nonempty draft only after confirmation.")],
    ],
  },
  'insight-card': {
    name: 'InsightCard',
    title: '指标洞察',
    description: '将读数、对照期、趋势和证据放在一张卡片中。延迟等指标下降时使用正向反馈。',
    props: [
      [
        'label / value / note',
        'string / ReactNode / ReactNode',
        siteText("指标名、格式化读数与数据依据。推测原因需另行标明。", "Metric name, formatted reading and evidence. Mark potential causes as hypotheses."),
      ],
      ['change / comparison', 'number / string', siteText("有符号的相对变化百分数，12 表示增长 12%。基期为零时省略。", "Signed percentage change. Use 12 for a 12% increase. Omit if the baseline is zero.")],
      ['trend / color', 'number[] / string', siteText("按时间先后提供读数与趋势线颜色。", "Chronological values and trend color.")],
      ['lowerIsBetter', 'boolean', siteText("设为 true 后下降为改善。", "Set true when a decrease represents improvement.")],
      ['onDetails / compact', '() => void / boolean', siteText("打开明细。compact 适合窄屏。", "Opens details. Compact mode suits narrow screens.")],
    ],
  },
  'memory-chips': {
    name: 'MemoryChips',
    title: '记忆偏好',
    description:
      '点击整行编辑记忆，向左滑动或用鼠标向左拖动，露出「确认删除」。右滑、点击空白处或按 Esc 收起。',
    props: [
      ['items', 'MemoryItem[]', siteText("提供 id、text、可选 source。scope 为 session 或 persistent。", "Provide id, text, scope and an optional source for each entry.")],
      [
        'onChange',
        '(items) => void | Promise<void>',
        siteText("由业务端确认后更新列表。保存失败时抛错。示例仅保存在页面状态中。", "Update the list after the app confirms. Throw on save failure. The demo keeps local state only."),
      ],
      ['compact', 'boolean', siteText("缩小行内边距，适用范围和来源紧跟记忆内容。", "Reduce row padding and place scope and source next to each entry.")],
    ],
  },
  'quota-banner': {
    name: 'QuotaBanner',
    title: '消息额度',
    description: '在输入区附近提示剩余消息和重置时间。用完后保留草稿，等业务端确认新额度。',
    props: [
      ['used / limit', 'number', siteText("本期使用量和总量，单位为消息条数。", "Current usage and total allowance in messages.")],
      ['resetAt', 'number', siteText("毫秒时间戳。省略时不显示倒计时。", "Timestamp in milliseconds. Omit to hide the countdown.")],
      ['onRefresh', '() => void', siteText("同一重置时间到达时触发一次。回调负责重新获取已用量。", "Fires once per reset time. Refresh the usage in this handler.")],
      ['action / compact', 'ReactNode / boolean', siteText("可选操作和紧凑样式。", "Optional actions and compact layout.")],
    ],
  },
  'suggestion-banner': {
    name: 'SuggestionBanner',
    title: '助手建议',
    description: '预告采纳后的具体变化，让用户决定应用、撤销或忽略。',
    props: [
      ['title / description', 'string / ReactNode', siteText("描述操作及其影响范围。", "Describe the action and the scope of its effects.")],
      ['applied / busy', 'boolean', siteText("由外部管理采纳结果和处理中状态。", "Manage acceptance and pending state externally.")],
      ['onApply / onDismiss', '() => void', siteText("分别处理采纳和忽略。外部写入另行确认。", "Handle acceptance and dismissal separately. Confirm external writes independently.")],
      ['onUndo', '() => void', siteText("传入时在采纳后显示撤销。", "Adds an undo action after acceptance.")],
      ['compact', 'boolean', siteText("缩小内边距。", "Use smaller padding.")],
    ],
  },
} as const;
