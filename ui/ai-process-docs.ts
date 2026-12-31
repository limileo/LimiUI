import { siteText } from './language';
const disclosure = [
  ['defaultOpen', 'boolean', siteText("首次渲染时是否展开，默认收起。", "Initial disclosure state. Collapsed by default.")],
  ['open / onOpenChange', 'boolean / (open: boolean) => void', siteText("传入 open 后由外部控制展开状态。", "Provide open to control disclosure externally.")],
] as const;

const statuses = "'pending' | 'running' | 'success' | 'error' | 'stopped'";

export const aiProcessDocs = {
  thinking: {
    name: 'Thinking',
    title: '思考中',
    description: '「思考中」右侧从 0.0 秒开始计时，每 0.1 秒更新一次。展开或收起摘要不打断计时，完成、停止或失败后保留本次耗时。',
    props: [
      ["variant","default | dots | bar",siteText("无子内容且运行中时可只显示圆点或短条，仍保留读屏名称。", "Without children, show only dots or bars while running. Keeps an accessible name.")],
      ['status', statuses, siteText("默认 running。等待、完成、失败或停止时切换为静态图标。", "Defaults to running. Other states use a static icon.")],
      ['label', 'string', siteText("自定义状态文字，默认随 status 更新。", "Override the label inferred from status.")],
      ['duration', 'number', siteText("指定耗时（秒），保留传入的小数精度，整秒显示为 1.0 秒这样的格式。省略时从进入 running 开始计时，结束时四舍五入到 0.1 秒。", "Elapsed seconds. Preserves decimal precision and shows one decimal for whole seconds.")],
      ['showDuration', 'boolean', siteText("默认 true。设为 false 可隐藏耗时，包括应用传入的 duration。", "Defaults to true. Set false to hide elapsed time, including supplied values.")],
      ['children', 'ReactNode', siteText("仅传入可公开的摘要。省略时隐藏展开操作。", "Only provide a public summary. Omit to hide the expander.")],
      ...disclosure,
    ],
  },
  'thought-chain': {
    name: 'ThoughtChain',
    title: '思考链路',
    description: '按步骤展示可公开的任务进度和结果。支持同时展开多个节点，失败时单独重试。',
    props: [
      ["items[].parallel / duration","ThoughtChainItem[] / number",siteText("并行任务的 ID 在整条链中唯一。点击重试回传失败子项 ID。耗时以秒计。", "Parallel task IDs must be unique across the chain. Retry receives the failed child ID.")],
      ['items', 'readonly ThoughtChainItem[]', siteText("按执行顺序传入步骤，每项提供唯一的 id、标题 title 和状态 status。", "Ordered steps with unique IDs and titles.")],
      ['items[].status', statuses, siteText("根据任务事件更新，保持同一步骤的 id 稳定。", "Update from task events. Keep each step ID stable.")],
      ['items[].description / content', 'ReactNode', siteText("description 始终显示，content 可展开查看。", "The description stays visible. Expand to inspect content.")],
      ['defaultOpenIds', 'readonly string[]', siteText("初始展开的步骤 id，默认全部收起。", "IDs to expand initially. Defaults to none.")],
      ['openIds / onOpenChange', 'readonly string[] / (ids: string[]) => void', siteText("外部控制展开的步骤，回调返回下一组 id。", "Control expanded steps. The callback receives the next set of IDs.")],
      ['onRetry', '(id: string) => void', siteText("提供后显示失败步骤的重试按钮。应用负责重新执行并更新步骤状态。", "Enable retry on failed steps. The app reruns the operation and updates its status.")],
      ['label', 'string', siteText("列表的无障碍名称，默认为「思考链路」。", "Accessible name of the step list.")],
    ],
  },
  'tool-call': {
    name: 'ToolCall',
    title: '工具调用',
    description: '同时查找录音和笔记。文字已停，录音结果先展示，笔记仍在检索。可重播整个过程，也可模拟超时后只重试笔记检索。',
    props: [
      ["variant / duration","default | chip / number",siteText("紧凑模式用于多工具排列，耗时按秒传入。输入输出需先脱敏。", "Compact mode suits multiple tools. Use seconds for duration and redact input and output.")],
      ['name', 'string', siteText("必填。工具的显示名称。", "Required display name of the tool.")],
      ['status', statuses, siteText("必填。调用状态由业务层维护。", "Required call state managed by the application.")],
      ['input / output', 'string', siteText("仅传入已脱敏的文本，保留换行。两者都省略时隐藏展开操作。", "Redacted, multiline text only. Omit both fields to hide the expander.")],
      ['onRetry', '() => void', siteText("失败时点击重试触发，未传时隐藏按钮。", "Called on retry after failure. Omit to hide the button.")],
      ...disclosure,
    ],
  },
  'tool-approval': {
    name: 'ToolApproval',
    title: '工具授权',
    description: '在调用前说明访问范围，提供拒绝和单次允许操作。权限校验与执行由业务端负责。',
    props: [
      ['title', 'string', siteText("必填。清楚说明要执行的操作。", "Required. Describe the proposed action clearly.")],
      ['description', 'ReactNode', siteText("补充涉及的数据、用途和影响。", "Explain what data is involved, why and what will change.")],
      ['status', "'pending' | 'approved' | 'rejected'", siteText("省略时组件记录本次决定。受控时由外部更新状态。新请求应使用新的 key。", "If omitted, the component stores this decision. Update controlled state externally. Give each request a unique key.")],
      ['onApprove / onReject', '() => void', siteText("必填。用户允许一次或拒绝时分别调用。", "Required handlers for one-time approval and denial.")],
    ],
  },
} as const;
