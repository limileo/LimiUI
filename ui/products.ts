import { siteText } from './language';
import { sites, flows, dashboards } from './template-catalog';
import { recipes } from './catalog';
import { iconPage } from './icon-guide';
import { tagline as description } from './language';
import Composer from './blocks/composer';
import Queue from './blocks/queue';
import Progress from './blocks/progress';
import Search from './blocks/search';
import References from './blocks/references';
import Versions from './blocks/versions';
import Compare from './blocks/compare';
import Builder from './blocks/builder';
import Trend from './blocks/trend';
import Usage from './blocks/usage';

export const blocks = [
  { id: 'composer', title: siteText("智能输入面板", "AI composer"), name: 'AIComposer', Demo: Composer, related: ['sender','composer-workspace','composer-attachments','permission-picker','model-picker','reasoning-picker','voice-input','context-usage'],
    description: siteText("上方切换设备和目录，点「…」选择随任务附带的资料。下方左侧添加附件、调整权限，右侧切换模型和推理强度、录音或发送。", "Select a device, folder and context above the input. Attach files, adjust permissions, choose a model, record audio and send below.") },
  { id: 'queue', title: siteText("文件队列", "File queue"), name: 'FileQueue', Demo: Queue, related: ['composer-attachments','attachments','file-card'],
    description: siteText("依次处理三个文件。第二项会模拟一次失败，可以移除等待项，或仅重试失败项。", "Process three files in order. The second file fails once so you can retry it or remove a queued item.") },
  { id: 'progress', title: siteText("任务进度", "Task progress"), name: 'AgentProgress', Demo: Progress, related: ['thinking','thought-chain','tool-call'],
    description: siteText("compact 模式展示已完成数、总数和 note 附注，展开可看每步详情。重试会保留成功步骤，交由业务回调推进。", "Compact mode shows completion counts and notes. Expand for details. A retry keeps completed steps.") },
  { id: 'search', title: siteText("网页检索", "Web search"), name: 'WebSearch', Demo: Search, related: ['sources','thinking'],
    description: siteText("每条结果用 status 标记等待读取、阅读中、已读、已引用或读取失败。用 visibleCount 设置初始条数。示例使用预置结果，实际查询由宿主发起。", "Show a reading status per result and set visibleCount to limit the list. The host supplies search results.") },
  { id: 'references', title: siteText("来源核对", "Check sources"), name: 'SourceViewer', Demo: References, related: ['citation','sources'],
    description: siteText("在资料列表中切换引用，直接查看原始摘录。可嵌入工作台侧栏和移动端抽屉。", "Select citations to inspect original excerpts in a sidebar or a drawer.") },
  { id: 'versions', title: siteText("文档版本", "Versions"), name: 'ArtifactWorkspace', Demo: Versions, related: ['artifact','message-branch','markdown'],
    description: siteText("对照版本、预览 Markdown、检查源码，导出当前选择的版本。", "Compare versions, preview Markdown and export the selected version.") },
  { id: 'compare', title: siteText("回答对比", "Compare answers"), name: 'ModelCompare', Demo: Compare, related: ['message-actions','feedback'],
    description: siteText("对比两条示例回答、耗时与用量，选择一条作为最终结果。", "Compare answers, response times and usage. Select the answer to keep.") },
  { id: 'builder', title: siteText("助手配置", "Configure agent"), name: 'AgentBuilder', Demo: Builder, related: ['input-group','textarea','model-picker'],
    description: siteText("编辑助手身份、工作指令和模型，保存后在本页生成配置预览。", "Edit the assistant name, instructions and model. Save to preview the configuration.") },
  { id: 'trend', title: siteText("调用趋势", "Call trend"), name: 'TrendChart', Demo: Trend, related: ['area-chart','line-chart','sparkline'],
    description: siteText("用指针或键盘查看不同日期的值。每组数据使用同一计量单位。", "Explore daily values with the pointer or keyboard. Each series uses the same unit.") },
  { id: 'usage', title: siteText("模型用量表", "Model usage"), name: 'UsageDashboard', Demo: Usage, related: ['table','pagination','checkbox'],
    description: siteText("搜索、筛选、排序、跨页勾选，并导出示例记录。全选只作用于当页，修改筛选会清空选择。", "Search, sort, select across pages and export. Select all applies to the current page. Changing filters clears selection.") },
];
export type Block = typeof blocks[number];

// 页面统一用 blocks/<id>，源码键仍区分独立模块和基础组件示例。
export const blockCatalog = [
  ...blocks.map(item => ({ ...item, sourceId: 'blocks/' + item.id })),
  ...recipes.map(item => ({ ...item, sourceId: item.id })),
];
export const blockSummary = siteText(`前 ${blocks.length} 个模块可从 limiui/blocks 按需引入，后 ${recipes.length} 个示例可在「代码」中复制完整源码。`, `Import ${blocks.length} blocks from limiui/blocks or copy the other ${recipes.length} examples into your project.`);

// 目录、全站搜索和静态页面共用章节地址，离线版使用相同的片段标识。
export const tokenSections = {
  'tokens/colors': [siteText("语义颜色", "Semantic colors"), siteText("按文字、表面、操作、图表和状态选色。切换深浅主题查看色值，点击色块复制 CSS 变量。", "Inspect colors by purpose. Switch themes and click a swatch to copy its CSS variable.")],
  'tokens/type': [siteText("文字层级", "Typography"), siteText("从首屏标题到时间戳，对照六档字阶的字号、字重、行高与实际文案。", "Compare six type styles, from headlines to timestamps.")],
  'tokens/spacing': [siteText("间距", "Spacing"), siteText("用 4px 基准排列标签、控件和内容组。对比文件行与紧凑操作行的两侧留白。", "Use a 4px grid for labels, controls and groups. Compare regular and compact insets.")],
  'tokens/radii': [siteText("连续圆角", "Corners"), siteText("对比输入框、表格、按钮和容器的基础半径，查看连续圆角的换算值与兼容写法。", "Compare radii and see how continuous corners fall back in other browsers.")],
  'tokens/shadows': [siteText("投影层级", "Shadows"), siteText("从静态表格到模态对话框，按遮挡关系选择五档投影，查看当前主题的阴影参数。", "Choose one of five levels from tables to modal dialogs.")],
  'tokens/borders': [siteText("描边与高度", "Borders and sizes"), siteText("对比四档工具栏高度，试用输入框聚焦与报错效果，查看内描边的颜色配比。", "Compare four heights, focus states and error borders.")],
};
export const destinations = [
  ['home', siteText("首页", "Home"), description],
  ['components', siteText("组件总览", "Components"), siteText("浏览 LimiUI 全部基础控件与 AI 对话组件。", "Explore components for React apps and AI chat.")],
  ['tasks',siteText("按任务查找", "By task"),siteText("从要解决的问题出发，找到交互示例、相关组件和接入要点。", "Find a working example by task.")],
  ['blocks', siteText("组合模块", "Blocks"), blockSummary],
  ['templates', siteText("应用模板", "Templates"), siteText("浏览产品主页、着陆页、AI 工作流、数据看板和 AI 工作区，下载可独立运行的 React 工程。", "Explore sites, workflows, dashboards and AI assistants. Download the source.")],
  ...sites.map(d=>['templates/'+d.id,d.title,d.description] as const),
  ...flows.map(d=>['templates/'+d.id,d.title,d.description] as const),
  ...dashboards.map(d=>['templates/'+d.id,d.title+siteText("看板", " dashboard"),d.description] as const),
  ['templates/chat',siteText("对话助手", "Chat assistant"),siteText("管理会话、选择提示词，编辑和导出不同版本的文稿。", "Manage chats and prompts, edit drafts and export versions.")],
  ['templates/research',siteText("资料研究工作台", "Research workspace"),siteText("从模拟访谈查阅原文、整理笔记并导出报告。", "Review interviews, take notes and export a report.")],
  ['playground',siteText('在线编辑器', 'Playground'),siteText('编辑 React 示例，实时预览组件效果。', 'Edit React examples and preview components live.')],
  ['guide',siteText("快速接入", "Quick start"),siteText("在 React 项目中安装 LimiUI。", "Install LimiUI in React.")],
  ['tokens',siteText("设计规范", "Design"),siteText("从组件的实际用法查找设计变量，切换深浅主题，对照尺寸、颜色和交互状态。", "Explore tokens, dimensions, colors and interaction states in light and dark themes.")],
  ...Object.entries(tokenSections).map(([id, info]) => [id, ...info]),
  ['motion',siteText("动效规范", "Motion"),siteText("比较与使用 Limi Motion 缓动曲线。", "Compare Limi Motion easing curves.")],
  ['illustrations',siteText("插画库", "Illustrations"),siteText("查看智能助手和场景插画。", "Explore the assistant and its illustrations.")],
  [iconPage.id, iconPage.title, iconPage.description],
  ['changelog',siteText("更新日志", "Changelog"),siteText("版本、变更和迁移建议。", "Changes and migration notes.")],
  ['plans',siteText("版本与授权", "Licensing"),siteText("查看组件库、示例工程的使用范围和许可。", "Review usage terms for the library and example projects.")],
];

export const tasks = [
  { title: siteText("如何只改写一段文字？", "How can I rewrite a selection?"), target:'templates/writing',related:['inline-edit','diff-view','voice-input'],
    description:siteText("记录选区和原文，先展示增删，再确认替换。切换文稿时取消未完成的请求。", "Keep a copy of the selection and show changes before replacing it. Cancel pending requests when switching documents.") },
  { title: siteText("助手可以先给计划再执行吗？", "Can the assistant plan before it acts?"), target:'templates/agent',related:['agent-plan','tool-approval','memory-chips','quota-banner'],
    description:siteText("先校验前置任务，再确认访问范围。拒绝保留计划，中断后从当前步骤继续。", "Check dependencies, then request permission. Keep the plan if access is denied and resume after interruptions.") },
  { title: siteText("如何核对助手的分析结论？", "How do I verify an analysis?"), target:'templates/analytics',related:['insight-card','suggestion-banner','line-chart'],
    description:siteText("按模型和日期筛选，查看峰值当日明细，对照前一周期并导出原始数据。", "Filter by model and date. Check peak days against the previous period and export raw data.") },
  { title: siteText("怎样在流式输出中停止？", "How do I stop streaming?"), target: 'blocks/chat', related: ['sender','streaming-text','message-list'],
    description: siteText("停止时取消请求，保留已收到的文字。用每次请求的标识过滤迟到片段。", "Cancel the request, keep partial output and use request IDs to ignore late events.") },
  { title: siteText("文件上传失败时，怎样只重试一项？", "How do I retry one upload?"), target: 'blocks/queue', related: ['composer-attachments','file-card','attachments','progress'],
    description: siteText("让每份文件独立记录状态，重试失败项时保留已就绪的文件。", "Track each upload separately so completed files stay ready.") },
  { title: siteText("如何让工具只读取一次？", "How do I grant one-time access?"), target: 'templates/research', related: ['tool-approval','tool-call','thought-chain'],
    description: siteText("先展示文件清单和用途。拒绝时不发起读取，服务端校验并消费单次授权。", "Show the files and their purpose. Read only after consent and consume authorization on the server.") },
  { title: siteText("用户怎样核对回答的来源？", "How do I check sources?"), target: 'blocks/references', related: ['citation','sources','drawer'],
    description: siteText("引用编号和原文使用相同的资料标识。小屏用抽屉，关闭时回到原来的引用。", "Use the same source ID for citations and excerpts. On mobile, restore focus when the drawer closes.") },
  { title: siteText("怎样查看并导出历史版本？", "How do I export previous versions?"), target: 'blocks/versions', related: ['artifact','message-branch','markdown'],
    description: siteText("用版本标识保存每个回答。导出时使用当前版本，并保留对应出处。", "Save answers by version ID. Export the selected version with its sources.") },
  { title: siteText("如何展示失败步骤和恢复进度？", "How can I recover from a failed step?"), target: 'blocks/progress', related: ['thinking','thought-chain','tool-call'],
    description: siteText("展示可公开的任务事件。区分用户取消和服务失败，允许重试出错的步骤。", "Show public progress events and distinguish failures from cancellations. Retry the failed step.") },
  { title: siteText("怎样切换模型并控制上下文？", "How do I change models and manage context?"), target: 'blocks/composer', related: ['sender','composer-workspace','composer-attachments','permission-picker','model-picker','reasoning-picker','voice-input','context-usage'],
    description: siteText("输入框保留草稿。超出模型限制时禁止发送，仍然允许编辑和切换模型。", "Keep drafts editable. Block sending over the context limit while allowing model changes.") },
  { title: siteText("怎样跨页勾选用量明细？", "How do I select rows across pages?"), target: 'blocks/usage', related: ['table','pagination','checkbox'],
    description: siteText("按记录标识保留选择，调整筛选条件时清空。导出前显示实际选择数量。", "Store row IDs, clear them on filter changes and show the selection count before export.") },
];
// 旧书签、离线片段和已发布的目录 ID 均可打开合并后的页面。
export function canonicalRoute(id: string) {
  if (id === 'tokens/icons') return iconPage.id;
  return id.replace(/^recipes(?=\/|$)/, 'blocks');
}
export function pathFor(id: string, entries: { id: string }[]) {
  id = canonicalRoute(id);
  if (id === 'home' || !id) return '/';
  // 组件名与分类同名时优先保留组件的公开地址，例如 Feedback。
  if (entries.some(item => id === 'components/' + item.id)) return '/components/category/' + id.slice(11);
  return (entries.some(item => item.id === id) ? '/components/' : '/') + id;
}
export function routeFor(path: string, entries: { id: string }[]) {
  const parts = canonicalRoute(path.replace(/^\/|\/$/g, ''));
  if (parts.startsWith('components/category/')) return 'components/' + parts.slice('components/category/'.length);
  return (parts.startsWith('components/') && entries.some(item => 'components/' + item.id === parts)) ?
    parts.slice(11) : parts || 'home';
}

// 保持章节定位与整页回顶互斥。搜索弹窗关闭前，浏览器不允许焦点离开弹窗。
export function positionPage(route: string, view = window) {
  const doc = view.document;
  const section = route.startsWith('tokens/') ? doc.getElementById(route) : null;
  if (section) section.scrollIntoView({ block: 'start' });
  else view.scrollTo(0, 0);

  const target = route === 'tokens' ? doc.querySelector<HTMLElement>('.token-index')
    : route.startsWith('blocks/') ? doc.querySelector<HTMLElement>('.block-detail h2')
    : section?.querySelector('h2');
  if (!target) return;
  const focus = () => target.focus({ preventScroll: true });
  const dialog = doc.querySelector('dialog[open][data-state="closed"]');
  if (!dialog) return focus();
  dialog.addEventListener('close', focus, { once: true });
  return () => dialog.removeEventListener('close', focus);
}
