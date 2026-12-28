import { siteText } from './language';
export const aiAnswerDocs = {
  'streaming-text': {
    name: 'StreamingText',
    title: '流式文本',
    description: '增量到达时直接更新回答，保留换行。生成时显示光标，暂停或结束时保留已读内容。',
    props: [
      ['text', 'string', siteText("必填。将已收到的片段拼接后传入，组件按原文显示。", "Required. Append chunks before passing the full received text. Content is displayed verbatim.")],
      ['streaming', 'boolean', siteText("默认关闭。开启时显示光标并标记忙碌状态，减少动态时光标静止。", "Shows a cursor and busy state. Off by default. The cursor stays still under reduced motion.")],
      ['className', 'string', siteText("根元素的附加样式类。", "Additional class on the root element.")],
    ],
  },
  markdown: {
    name: 'Markdown',
    title: 'Markdown 回答',
    description: '按段落呈现标题、单层列表、引用、粗体、斜体、行内代码、链接与围栏代码。原始 HTML 按文字显示。',
    props: [
      ['children', 'string', siteText("必填。已收到的 Markdown 全文。支持 HTTP、HTTPS、站内路径与锚点，其他协议仅显示文字。", "Required Markdown received so far. Use supported links only.")],
      ['streaming', 'boolean', siteText("默认关闭。生成时开启光标，未闭合的围栏会持续显示已收到的代码。", "Show the cursor during generation. Unclosed fences display code as it arrives.")],
      ['className', 'string', siteText("根元素的附加样式类。", "Additional class on the root element.")],
    ],
  },
  'code-block': {
    name: 'CodeBlock',
    title: '代码块',
    description: '保留缩进和换行。长行可横向滚动，复制受限时自动选中代码，方便手动复制。',
    props: [
      ["filename / lineNumbers / collapseAfter","string / boolean / number",siteText("显示文件名和行号。超出指定行数时可展开，复制仍取原始全文。", "Show a filename and line numbers. Expand long snippets. Copy always includes the full source.")],
      ['code', 'string', siteText("必填。用于展示和复制的原始代码。空字符串时禁用复制。", "Required code to display and copy. Empty strings disable copying.")],
      ['language', 'string', siteText("代码栏的语言标签，默认「纯文本」。", "Language label. Defaults to plain text.")],
      ['className', 'string', siteText("根元素的附加样式类。", "Additional class on the root element.")],
    ],
  },
  sources: {
    name: 'Sources',
    title: '参考来源',
    description: '按引用顺序列出资料，支持折叠、直接打开链接或在当前页面查看摘要。',
    props: [
      ['items', 'readonly SourceItem[]', siteText("必填。每项提供唯一的 id、标题 title，可选摘要 description 和地址 href。空数组隐藏整个列表。", "Required sources with unique IDs, titles and optional descriptions.")],
      ['label', 'string', siteText("列表名称，默认「参考来源」。", "Label for the source list.")],
      ['defaultOpen', 'boolean', siteText("初始是否展开，默认开启。", "Expanded by default.")],
      ['onSelect', '(id: string) => void', siteText("选择时返回来源 id。提供后优先处理回调，省略时可打开 HTTP、HTTPS 或站内地址。", "Receives the selected source ID and takes precedence over opening a link.")],
      ['className', 'string', siteText("根元素的附加样式类。", "Additional class on the root element.")],
    ],
  },
  citation: {
    name: 'Citation',
    title: '行内引用',
    description: '点击正文中的序号查看出处与摘要。按 Esc 关闭并将焦点还给序号，点击外部也可收起。',
    props: [
      ["previewOnHover","boolean",siteText("鼠标移入或键盘聚焦预览，点击固定，Esc 关闭并回焦。", "Hover or focus to preview. Click to pin. Escape closes and restores focus.")],
      ['index', 'number', siteText("必填。与来源列表对应的序号，建议从 1 开始。", "Required position in the source list, preferably starting at one.")],
      ['title', 'string', siteText("必填。资料名称，也用于标注序号按钮。", "Required source title. Also labels the reference button.")],
      ['description', 'string', siteText("与引用段落有关的摘要。", "Summary relevant to the cited passage.")],
      ['href', 'string', siteText("HTTP、HTTPS 或站内地址。外部链接在新窗口打开。", "HTTP, HTTPS or internal URL. External links open in a new window.")],
      ['onSelect', '() => void', siteText("点击「查看来源」时触发，优先于 href。未提供地址或回调时仅展示摘要。", "Called on viewing the source. Takes priority over href. Omit both to hide the link.")],
      ['className', 'string', siteText("根元素的附加样式类。", "Additional class on the root element.")],
    ],
  },
} as const;
