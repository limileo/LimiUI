import { siteText } from './language';
// 首页工作台只在预设的本地示例间切换，不执行对话中的代码。
export const projects = [{ id: 'atlas', name: 'Atlas Cloud' }, { id: 'web', name: 'Limi Web' }];
export const screens = {
  network: { file: 'Network.tsx', title: siteText("全球节点看板", "Global nodes"), feature: siteText("延迟曲线", "Latency chart"), hide: 'Sparkline',
    prompt: siteText("做一个全球节点看板，用点阵地球展示连接，列出各个节点的延迟。", "Build a network dashboard with a dot globe and latency for each node."),
    answer: siteText("全球节点看板已就绪。点击城市可以定位节点，再次点击会恢复地球自转。", "Your dashboard is ready. Pick a city to locate a node, then select it again to resume rotation."),
    tools: [siteText("绘制点阵地球", "Draw the dot globe"), siteText("接入四组节点延迟数据", "Connect four latency series"), siteText("生成看板预览", "Render the dashboard")] },
  analytics: { file: 'Traffic.tsx', title: siteText("访问趋势分析", "Traffic trends"), feature: siteText("流量来源", "Traffic sources"), hide: 'RankChart',
    prompt: siteText("做一个流量看板，对比本期和上期的访问量，能导出 CSV。", "Compare visits with the previous period and add CSV export."),
    answer: siteText("现在可以切换 7 天和 14 天的访问趋势。导出的 CSV 会保留两期数据。", "Switch between 7 and 14 days. The CSV includes both periods."),
    tools: [siteText("整理访问记录", "Organize visits"), siteText("计算访问量和环比", "Calculate changes"), siteText("生成趋势看板", "Build traffic chart")] },
  tasks: { file: 'TaskList.tsx', title: siteText("官网上线清单", "Launch checklist"), feature: siteText("负责人", "Owner"), hide: 'Avatar',
    prompt: siteText("把官网上线前的工作整理成一份可以勾选的任务清单。", "Make a checklist for our website launch."),
    answer: siteText("已整理好上线清单。勾选任务会同步更新完成进度，也可以搜索和添加新任务。", "Your checklist is ready. Check off tasks to update progress or search and add new ones."),
    tools: [siteText("整理上线任务", "Gather launch tasks"), siteText("关联勾选状态和进度", "Connect tasks to progress"), siteText("生成任务清单", "Build checklist")] },
  assistant: { file: 'ResearchAssistant.tsx', title: siteText("用户访谈助手", "Research"), feature: siteText("反馈排行", "Top requests"), hide: 'RankChart',
    prompt: siteText("把访谈做成可以追问的研究助手，让我能回看每条反馈的出处。", "Build a research assistant that answers follow-up questions with sources."),
    answer: siteText("访谈助手包含 8 条示例记录，可以展开参考来源，或重新分析大家提到的搜索与导出问题。", "Explore eight sample interviews. Expand the sources or review the most common requests."),
    tools: [siteText("整理示例访谈", "Read interviews"), siteText("关联回答与原文", "Link answers to sources"), siteText("生成助手界面", "Build assistant")] },
};
export type Screen = keyof typeof screens;
export type Result = { screen: Screen; hidden: string[] };
export type Turn = {
  id: number;
  text: string;
  response: string;
  files: string[];
  result?: Result;
  status: 'confirm' | 'running' | 'stopped' | 'declined' | 'done';
  duration: number;
};
export type Thread = {
  id: number;
  project: string;
  name: string;
  time: string;
  turns: Turn[];
  draft: string;
};

export function example(text: string, previous?: Result) {
  const target = /访谈|研究助手|反馈排行|interview|research|top requests/i.test(text) ? 'assistant'
    : /任务|清单|待办|task|checklist/i.test(text) ? 'tasks'
    : /访问|流量|分析|CSV|traffic|visits/i.test(text) ? 'analytics'
    : /地球|节点|网络|network|globe|node/i.test(text) ? 'network' : undefined;
  const screen = target ?? previous?.screen;
  if (screen) {
    const demo = screens[screen];
    if (screen === 'network' && /隐藏地球|只保留节点列表|hide (the )?globe|latency changes in a list/i.test(text)) {
      const keep = previous?.screen === screen ? previous.hidden.filter(name => name !== 'DotGlobe') : [];
      return { response: siteText("已收起地球，保留节点位置和延迟数据，方便在窄屏上查看。", "The globe is hidden. Locations and latency remain visible on small screens."), result: { screen, hidden: [...keep, 'DotGlobe'] } };
    }
    if (text.includes(demo.feature) && /隐藏|移除|去掉|不要|关掉|显示|恢复|加上|hide|show|remove|restore/i.test(text)) {
      const hide = /隐藏|移除|去掉|不要|关掉|hide|remove/i.test(text);
      const keep = previous?.screen === screen ? previous.hidden.filter(name => name !== demo.hide) : [];
      return {
        response: siteText("已", "Done. ") + (hide ? siteText("隐藏", "Hide ") : siteText("显示", "Show ")) + demo.feature + siteText("，预览和代码已同步更新。", ". Preview and code updated."),
        result: { screen, hidden: hide ? [...keep, demo.hide] : keep },
      };
    }
    if (target) return { response: demo.answer, result: { screen, hidden: [] } };
  }
  return { response: siteText("这里是本地演示。试试告诉我想做哪一种界面，或点击下方的示例任务。", "This demo runs locally. Describe the interface you want or choose a sample task.") };
}

function seed(id: number, project: string, screen: Screen, time: string, name?: string, question?: string): Thread {
  const demo = screens[screen];
  const text = question ?? demo.prompt;
  return { id, project, time, name: name ?? demo.title, draft: '',
    turns: [{ id, text, ...example(text, { screen, hidden: [] }), files: [], status: 'done', duration: 3.8 }] };
}

export const initial: Thread[] = [
  seed(1, 'atlas', 'network', siteText("刚刚", "Now")),
  seed(2, 'atlas', 'analytics', siteText("12 分钟", "12 min")),
  seed(3, 'atlas', 'network', siteText("昨天", "Yesterday"), siteText("移动端延迟监控", "Mobile latency"), siteText("手机上只保留节点列表，每行展示延迟变化。", "Show latency changes in a list on mobile.")),
  seed(4, 'web', 'tasks', siteText("1 小时", "1 hr")),
  seed(5, 'web', 'assistant', siteText("昨天", "Yesterday")),
];

export function latest(thread: Thread) {
  return thread.turns.slice().reverse().find(turn => turn.status === 'done' && turn.result);
}
