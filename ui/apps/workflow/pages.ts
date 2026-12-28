import { siteText } from '../../language';
export const pages = [
  {
    id: 'writing',
    title: siteText("写作工作台", "Writing studio"),
    icon: 'edit',
    name: 'Writing Studio',
    description: siteText("从产品草稿到定稿。选择一句话改写，逐句核对差异，随时找回上一版。", "Rewrite a passage, review changes and restore previous versions."),
    features: [siteText("多文稿与选区审阅", "Selection review"), siteText("草稿快照与版本恢复", "Version history"), siteText("语音草稿与 Markdown 导出", "Voice drafts and Markdown")],
  },
  {
    id: 'agent',
    title: siteText("智能体工作台", "Agent workspace"),
    icon: 'bot',
    name: 'Agent Workspace',
    description: siteText("给研究助手安排一次访谈分析。调整计划，确认资料范围，再跟踪每一步的结果。", "Plan research, approve the sample scope and track results step by step."),
    features: [siteText("任务编排与前置依赖", "Step dependencies"), siteText("单次授权与中断恢复", "Approval and recovery"), siteText("访谈证据与报告导出", "Evidence and reports")],
  },
  {
    id: 'analytics',
    title: siteText("智能分析", "Insights"),
    icon: 'trend',
    name: 'AI Analytics',
    description: siteText("从请求量变化追到具体日期与模型。切换对照周期，验证助手给出的分析建议。", "Trace changes to a date and model. Compare periods and check the analysis."),
    features: [siteText("四项指标与同期对比", "Four metrics"), siteText("定位峰值与逐日核对", "Daily comparisons"), siteText("按筛选结果导出 CSV", "Filtered CSV export")],
  },
] as const;
export type WorkflowId = (typeof pages)[number]['id'];
export function isWorkflow(id: string): id is WorkflowId {
  return pages.some((p) => p.id === id);
}
