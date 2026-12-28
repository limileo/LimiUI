import { siteText } from '../../language';
export const sites = [
  {
    id: 'gateway', type: 'product', title: siteText("AI 网关主页", "AI gateway"), brand: 'Limi API',
    description: siteText("用点阵地球和接入示例介绍模型网关。选模型、查看请求和响应，再按调用量估算费用。", "Explore models, requests, sample responses and a usage calculator."),
    features: [siteText("全球航线首屏", "Dot globe"), siteText("Python 与 cURL 示例", "Python and cURL"), siteText("模型筛选与费用估算", "Model filters and pricing")],
  },
  {
    id: 'notes', type: 'product', title: siteText("会议纪要主页", "Meeting notes"), brand: 'Limi Notes',
    description: siteText("在产品页内回放文字记录，切换会议场景，核对结论和待办，再把纪要带走。", "Replay a meeting, check decisions and export notes."),
    features: [siteText("声纹与发言时间轴", "Speaker timeline"), siteText("三种会议场景", "Three meeting types"), siteText("导出 Markdown 纪要", "Markdown export")],
  },
  {
    id: 'vault', type: 'landing', title: siteText("企业私有部署着陆页", "Private AI"), brand: 'Limi Vault',
    description: siteText("从部署边界和使用规模入手，让企业访客比较三种架构，生成适合团队的评估清单。", "Compare three deployment options and generate an assessment checklist."),
    features: [siteText("等距分层机柜插画", "Layered server illustration"), siteText("部署架构对比", "Architecture comparison"), siteText("定制并下载评估清单", "Custom checklist")],
  },
  {
    id: 'build', type: 'landing', title: siteText("开发者日着陆页", "Developer day"), brand: 'Limi Build',
    description: siteText("把活动信息、讲者与日程放在同一页。访客可以筛选场次、安排个人议程并导入日历。", "Browse sessions and speakers. Build a schedule and export it to a calendar."),
    features: [siteText("参数化线框海报", "Wireframe poster"), siteText("按主题筛选与收藏", "Session filters"), siteText("导出日历文件", "Calendar export")],
  },
] as const;

export type SiteId = typeof sites[number]['id'];
export function isSite(value: string): value is SiteId {
  return sites.some(site => site.id === value);
}
