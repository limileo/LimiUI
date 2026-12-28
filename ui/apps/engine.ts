import { siteText } from '../language';
// 同一个确定性引擎用于离线演示和本地服务。外部模型只在 Node 端接入。
const interviewSamples = (localize: typeof siteText) => [
  localize("希望首页就能看到搜索，不想先打开项目。", "I want to search from home without opening a project."),
  localize("我翻了几层菜单才找到搜索。", "I had to dig through menus to find search."),
  localize("希望周会前能一键导出资料，最好是 Markdown。", "I’d like one-click Markdown export before our weekly meeting."),
  localize("搜索框躲得太好了，我上周才发现。", "I only discovered search last week."),
  localize("可以在列表上面直接搜索吗？", "Can you put search above the list?"),
  localize("整理完想导出报告，发给没开账号的同事。", "I need to export reports for teammates without accounts."),
  localize("搜索入口和放大镜都不太容易发现。", "The search button is hard to find."),
  localize("我想把访谈摘要导出到电脑，方便离线看。", "I want to export summaries to read offline."),
];
export const interviews = interviewSamples(siteText);

export type DocumentRef = { id: string; title: string; excerpt: string };
export type RequestData = {
  question: string;
  mode: 'chat' | 'research';
  docs: DocumentRef[];
  style: string;
  previous?: { role: 'user' | 'assistant'; content: string }[];
  revision: number;
};
export type ResultEvent = { type: 'text'; value: string } | { type: 'done' } | { type: 'error'; value: string };

export function sampleDocs(localize = siteText): DocumentRef[] {
  return interviewSamples(localize).map((excerpt, index) => ({
    id: 'interview-' + index, title: localize("访谈记录 ", "Interview ") + String(index + 1).padStart(2, '0'), excerpt,
  }));
}

export function interviewTopics(docs: DocumentRef[], localize = siteText) {
  return [localize("搜索", "Search"), localize("导出", "Export")].map(term => ({
    term, ids: docs.filter(doc => doc.excerpt.toLowerCase().includes(term.toLowerCase())).map(doc => doc.id),
  }));
}

export function answer({ question, mode, docs, style, revision }: RequestData, localize = siteText) {
  if (mode === 'chat') {
    if (/邀请函|试饮会|invitation|tasting/i.test(question)) return localize("## 这杯春天，想先请你尝尝\n\n你好，老朋友。\n\n新一季的咖啡刚刚调好。这个周六下午三点，欢迎来山野咖啡，和我们一起尝尝白桃冷萃和桂花拿铁。\n\n带上一个喜欢散步的朋友，来店里领一张街区地图。第一站是咖啡，下一站由你决定。\n\n山野咖啡 敬邀", "## A taste of spring\n\nHello, friend.\n\nJoin us at Hillside Coffee this Saturday at 3 PM for a peach cold brew or an osmanthus latte.\n\nBring a friend and pick up a neighborhood walking map. Coffee is the first stop. The rest is up to you.\n\nHillside Coffee");
    if (/咖啡|上新活动|春日企划|coffee|spring launch/i.test(question)) return (revision % 2 ? localize("## 沿着花香去散步\n\n", "## Follow the flowers\n\n") : localize("## 把春天装进杯子\n\n", "## Spring in a Cup\n\n")) +
      localize("邀请附近的上班族和街区居民，用一杯咖啡的时间，重新认识每天经过的那条街。", "Invite neighbors to rediscover their street over coffee.") +
      (style === 'brief' ? localize("\n\n限定饮品搭配一张散步地图，集齐两枚印章可换一张春日明信片。", "\n\nPair a seasonal drink with a walking map. Collect two stamps for a postcard.") :
        localize("\n\n### 01　春日限定\n\n- **白桃冷萃**　轻盈果香，搭配一片风干白桃。\n- **桂花拿铁**　暖奶与花香，适合微凉的清晨。\n\n### 02　沿街散步计划\n\n购买任意限定饮品，领取手绘地图。在花店和书店分别集章，回到咖啡店即可兑换一张春日明信片。\n\n### 03　第一周排期\n\n- **周一至周二**　敲定合作门店，确认印章和地图。\n- **周三至周四**　试饮、拍摄海报并发布路线。\n- **周五至周日**　开放集章，统计兑换量和回访人数。", "\n\n### Spring specials\n\n- **Peach cold brew** with dried white peach.\n- **Osmanthus latte** with warm milk and a floral finish.\n\n### Neighborhood walk\n\nPick up a map with a seasonal drink. Collect stamps at the florist and bookstore, then return for a postcard.\n\n### Launch week\n\n- **Mon–Tue** Confirm partners and maps.\n- **Wed–Thu** Host a tasting and publish the route.\n- **Fri–Sun** Open the walk and track redemptions and return visits."));
    if (/^(整理成行动清单|总结这份周报|Make a checklist|Summarize this update)[：:]/i.test(question)) {
      const lines = question.substring(question.search(/[：:]/) + 1).split(/[。；，.,\n]/).map(s => s.trim()).filter(Boolean);
      if (lines.length) return '## ' + (question.startsWith(localize("总结", "Summarize")) ? localize("本周进展", "Weekly update") : localize("行动清单", "Checklist")) + '\n\n' +
        lines.map((s, i) => (style === 'brief' ? '- ' : (i+1) + '. ') + s).join('\n');
    }
    if (/安装|接入|下载|install|download/i.test(question)) return localize("在 React 项目根目录运行 npm install limiui，然后在应用入口引入 limiui/styles.css。使用组合模块时再引入 limiui/blocks.css。", "Run npm install limiui in your React project root. Import limiui/styles.css in the app entry and add limiui/blocks.css for blocks.");
    if (/笑|有趣|段子|冷知识|joke/i.test(question)) return revision % 2
      ? localize("产品经理说要一个没有边界的设计。于是我把所有边框都删了。", "The product manager asked for a design without boundaries. I removed every border.")
      : localize("为什么设计师很少迷路？因为他走两步就会对齐。", "Why do designers rarely get lost? They always snap to the grid.");
    if (/总结|清单|计划|整理|summary|plan|checklist/i.test(question)) return localize("### 三步行动清单\n- 写下最重要的一个问题\n- 找到能验证它的原始资料\n- 确认负责人和下一次复盘时间\n\n当前为本地示例，可在服务端接入自己的模型。", "### Checklist\n- Pick one question\n- Find a primary source\n- Set an owner and review date\n\nThis local demo can connect to a model on your server.");
    return localize("收到你的消息了。这里是本地演示助手，可以试试「讲个设计师笑话」「如何安装组件」或「整理一份行动清单」。连接模型后即可自由提问。", "This is a local demo. Ask for a design joke, installation instructions or a checklist. Connect a model for open-ended replies.");
  }
  const samples = interviewSamples(localize);
  if (docs.length === samples.length && docs.every((doc, i) => doc.excerpt === samples[i])) {
    const [search, exportCount] = interviewTopics(docs, localize).map(topic => topic.ids.length);
    const aboutExport = /导出|export/i.test(question);
    const result = aboutExport
      ? localize("建议增加 Markdown 导出。", "Add Markdown export. ") + exportCount + localize(" 人提到周会分享、跨团队协作或离线阅读。", " people mentioned meetings, collaboration or offline reading.")
      : localize("建议先把搜索框移到列表顶部。", "Move search above the list first. ") + search + localize(" 人提到搜索入口难找，另有 ", " people missed search and ") + exportCount + localize(" 人希望能导出报告。", " wanted to export reports.");
    const actions = aboutExport
      ? localize("- 在报告页提供一键下载，优先支持 Markdown。\n- 附上资料标题和笔记，方便同事离线核对。\n- 请三位受访者试用，记录从导出到分享的耗时。", "- Add one-click Markdown downloads.\n- Include titles and notes for offline review.\n- Ask three participants to test sharing.")
      : localize("- 在首屏固定搜索入口，支持快捷键唤起。\n- 用同一组查找任务复测发现率。\n- 在报告页提供导出入口，保留引用出处。", "- Keep search visible and add a shortcut.\n- Repeat the same search tasks.\n- Export reports with citations.");
    return (revision % 2 ? localize("### 下一版优先级\n", "### Priorities\n") : '') + result +
      (style === 'brief' ? '' : localize("\n\n**下一步**\n", "\n\n**Next steps**\n") + actions);
  }
  const terms = Array.from(question.matchAll(/[\u4e00-\u9fa5]{2,}|[a-z0-9]+/gi), m => m[0].toLowerCase())
    .flatMap(word => /^[a-z0-9]/.test(word) ? [word] : Array.from({ length: word.length - 1 }, (_, i) => word.slice(i, i + 2)));
  const ranked = docs.flatMap((doc, i) => doc.excerpt.split(/[\r\n。！？]+/).filter(s => s.trim()).slice(0, 100)
    .map(s => ({ i, s: s.trim().slice(0, 190), score: terms.filter(term => s.toLowerCase().includes(term)).length })))
    .sort((a,b) => b.score - a.score);
  return '### ' + (ranked[0]?.score ? localize("与问题相关的摘录", "Relevant excerpts") : localize("资料摘录", "Excerpts")) + '\n' +
    ranked.slice(0, style === 'brief' ? 2 : 5).map(item => '- [' + (item.i + 1) + '] ' + item.s).join('\n') +
    localize("\n\n已检索 ", "\n\nSearched ") + docs.length + localize(" 份资料。当前本地模式按关键词提取原文。", " files. Local mode matches keywords.");
}

export async function* localEvents(data: RequestData, signal: AbortSignal): AsyncGenerator<ResultEvent> {
  const chars = Array.from(answer(data));
  for (let i = 0; i < chars.length; i += 3) {
    if (signal.aborted) return;
    await new Promise(resolve => setTimeout(resolve, 48));
    if (signal.aborted) return;
    yield { type: 'text', value: chars.slice(i, i + 3).join('') };
  }
  yield { type: 'done' };
}
