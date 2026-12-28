import { avatarPhoto } from './avatar-photo';
import { siteText } from './language';
import { useState, type ReactNode } from 'react';
import {
  ActivityCalendar, Attachments, Avatar, Badge, BarChart, Bubble, Checkbox, CodeBlock, DonutChart, DotGlobe,
  Heatmap, RankChart, SegmentedControl, Sender, Slider, Sparkline, Switch, Table,
} from '@/components/ui';
import { Assistant, Scene, type SceneProps } from '../src/components/ui/illustrations/parts';
import { Icon } from './shared';
import { ShowcaseRow } from './showcase-row';
import { tokenActivity } from './examples/activity-calendar';

function Panel({ name, title, to, action, children }: {
  name: string; title: string; to: string; action?: ReactNode; children: ReactNode;
}) {
  return <article className="specimen squircle" data-sample={to}>
    <div className="sample-header">
      <a className="specimen-link" href={'#' + to} aria-label={title + siteText("，查看 ", ", view ") + name + siteText(" 组件", " component")} title={name}>
        {to === 'sender' && <svg viewBox="0 0 224 160" className="limi-illustration" data-animated="true" aria-hidden="true" fill="none">
          <Scene name="finder" drawing={Face}/>
        </svg>}
        {title}
      </a>
      {action}
    </div>
    {children}
  </article>;
}

const periods = {
  week: [1320, 1480, 1296, 1830, 1612, 1920, 2240],
  month: [990, 1120, 960, 800, 980, 840, 1240, 1390, 1120, 1370, 1180, 1070, 1220, 1510, 1580,
    1380, 1470, 1220, 1290, 1410, 1770, 1810, 1610, 1320, 1480, 1296, 1830, 1612, 1920, 2240],
};

function UsageDemo() {
  const [range, set] = useState<keyof typeof periods>('month');
  const total = periods[range].reduce((sum, n) => sum + n, 0);
  const change = (total / (range === 'month' ? 36000 : 10500) - 1) * 100;
  return <Panel name="Sparkline" title={siteText("API 调用量", "API calls")} to="sparkline" action={
    <SegmentedControl label={siteText("调用统计周期", "Date range")} value={range} onChange={set} options={[
      { label: siteText("7 天", "7 days"), value: 'week' }, { label: siteText("30 天", "30 days"), value: 'month' },
    ]}/>
  }>
    <div className="usage-metric" aria-live="polite">
      {total.toLocaleString('en-US')}
      <small><Icon name="trend" size={15}/>{change.toFixed(1)}%</small>
    </div>
    <div className="usage-plot">
      {(['week','month'] as const).map(key => <div key={key} aria-hidden={range !== key}>
        <Sparkline values={periods[key]} label={siteText("近 ", "Last ") + periods[key].length + siteText(" 天调用量", " days")} height={85}
          color="var(--limi-chart-indigo)"/>
      </div>)}
    </div>
  </Panel>;
}

function Face({ id }: SceneProps) {
  return <Assistant id={id} facing="left" angle={-8} scale={1.25} eyes="open" motion="tilt"/>;
}

function Finder({ onSearch }: { onSearch: (term: string) => void }) {
  const [draft, set] = useState('');
  return <Panel name="Sender" title={siteText("想找什么组件？", "Find a component")} to="sender">
    <Sender label={siteText("查找组件和模板", "Search components and templates")} sendLabel={siteText("查看搜索结果", "View results")} placeholder={siteText("输入关键词，试试「思考链路」", "Try “reasoning steps”")}
      value={draft} onChange={set} onSubmit={text => onSearch(text.trim())}
      prefix={<div className="find-prompts">
        {[siteText("AI 对话", "AI chat"), siteText("文件上传", "Upload"), siteText("数据看板", "Charts")].map(term => <button key={term} type="button" className="squircle"
          onClick={() => onSearch(term)}>{term}</button>)}
      </div>}/>
  </Panel>;
}

function WorldDemo() {
  const [paused, setPaused] = useState(false);
  return <Panel name="DotGlobe" title={siteText("全球节点", "Global nodes")} to="dot-globe">
    <DotGlobe variant="sphere" height="100%" label={siteText("全球连接", "Global network")} interactive paused={paused} speed={.65}/>
    <button className="icon-btn squircle" type="button" aria-label={paused ? siteText("继续地球动画", "Resume globe") : siteText("暂停地球动画", "Pause globe")}
      onClick={() => setPaused(v => !v)}><Icon name={paused ? 'play' : 'pause'} size={15} animated/></button>
  </Panel>;
}

const documents = [
  { name: siteText("用户调研报告.pdf", "Research.pdf"), size: 2348040 },
  { name: siteText("使用数据.xlsx", "Usage.xlsx"), size: 193536 },
  { name: siteText("产品需求文档.docx", "Requirements.docx"), size: 81920 },
];

function FileDemo() {
  const [files, set] = useState(documents);
  return <Panel name="Attachments" title={siteText("项目附件", "Attachments")} to="attachments" action={
    <button className="icon-btn squircle" type="button" aria-label={siteText("恢复示例附件", "Restore files")}
      disabled={files.length === documents.length} onClick={() => set(documents)}><Icon name="reset" animated size={16}/></button>
  }>
    {files.length ? <Attachments items={files} onRemove={i => set(files.filter((_, index) => i !== index))}/> :
      <button type="button" className="sample-reset squircle" onClick={() => set(documents)}>{siteText("恢复示例附件", "Restore files")}</button>}
  </Panel>;
}

function Notifications() {
  return <Panel name="Switch" title={siteText("通知设置", "Notifications")} to="switch" action={<Icon name="bell" size={17}/>}>
    <div className="sample-settings squircle">
      {[siteText("有人提到我", "Mentions"), siteText("项目进度更新", "Project updates"), siteText("每周数据摘要", "Weekly digest")].map((text, i) =>
        <Switch label={text} key={text} defaultChecked={i !== 1}/>)}
    </div>
  </Panel>;
}

const tasks = [siteText("梳理用户反馈", "Review feedback"), siteText("确认原型细节", "Confirm prototype"), siteText("更新组件文档", "Update docs"), siteText("邀请团队评审", "Invite reviewers")];
function Tasks() {
  const [done, set] = useState([true, true, false, false]);
  return <Panel name="Checkbox" title={siteText("发布清单", "Launch checklist")} to="checkbox" action={<span>{done.filter(Boolean).length} / {tasks.length}</span>}>
    <div className="sample-tasks">
      {tasks.map((text,i) => <Checkbox key={text} label={text} checked={done[i]}
        onChange={() => set(old => old.map((v,j) => j === i ? !v : v))}/>)}
    </div>
  </Panel>;
}

const members = [
  { name: siteText("陈晨", "Chen Chen"), role: siteText("管理员", "Admin"), online: true, photo: avatarPhoto },
  { name: siteText("刘晓", "Liu Xiao"), role: siteText("设计师", "Designer"), online: true },
  { name: siteText("周宁", "Zhou Ning"), role: siteText("开发者", "Developer"), online: false },
];

function Team() {
  const [view, setView] = useState<'all' | 'online'>('all');
  return <Panel name="Table" title={siteText("团队成员", "Team")} to="table" action={
    <SegmentedControl label={siteText("成员状态", "Member status")} value={view} onChange={setView}
      options={[{label:siteText("全部", "All"), value:'all'}, {label:siteText("在线", "Online"), value:'online'}]}/>
  }>
    <Table aria-label={siteText("团队成员", "Team")}>
      <thead><tr><th>{siteText("成员", "Name")}</th><th>{siteText("角色", "Role")}</th><th>{siteText("状态", "Status")}</th></tr></thead>
      <tbody>{members.filter(member => view === 'all' || member.online).map(member =>
        <tr key={member.name}>
          <td><span className="sample-person"><Avatar name={member.name} src={member.photo} size={26}/>{member.name}</span></td>
          <td>{member.role}</td><td><Badge tone={member.online ? 'success' : 'neutral'}>{member.online ? siteText("在线", "Online") : siteText("离线", "Offline")}</Badge></td>
        </tr>)}</tbody>
    </Table>
  </Panel>;
}

function Adjustments() {
  const [detail, setDetail] = useState(68);
  const [style, setStyle] = useState(42);
  return <Panel name="Slider" title={siteText("图像参数", "Image settings")} to="slider" action={<Icon name="sliders" size={17}/>}>
    <div className="sample-levels squircle">
      <div>{siteText("细节强度", "Detail")} <b>{detail}%</b></div>
      <Slider aria-label={siteText("细节强度", "Detail")} value={detail} onValueChange={setDetail} showTooltip={false}/>
      <div>{siteText("风格参考", "Style reference")} <b>{style}%</b></div>
      <Slider aria-label={siteText("风格参考", "Style reference")} variant="timeline" value={style} onValueChange={setStyle} showTooltip={false}/>
    </div>
  </Panel>;
}

function Activity() {
  return <Panel name="Heatmap" title={siteText("工作时段", "Work hours")} to="heatmap" action={<span>{siteText("本周", "This week")}</span>}>
    <Heatmap label={siteText("工作日每小时活跃人数", "Hourly active users on weekdays")} color="var(--limi-chart-jade)" columns={['09','10','11','12','13','14','15','16','17','18','19','20']}
      rows={[siteText("一", "Mo"),siteText("二", "Tu"),siteText("三", "We"),siteText("四", "Th"),siteText("五", "Fr")].map((label,i) => ({ label, values:
        [16, 32, 40, 12, 7, 23, 39, 48, 36, 25, 19, 9].map((n,j) => Math.round(n * (.42 + (i * 5 + j * 3) % 11 / 12)))
      }))}/>
  </Panel>;
}

function Channels() {
  const [range, set] = useState<'week' | 'month'>('week');
  const values = range === 'week' ? [8640, 6750, 4190, 2810] : [32268, 19400, 10560, 8280];
  return <Panel name="RankChart" title={siteText("访问来源", "Traffic sources")} to="rank-chart" action={
    <SegmentedControl label={siteText("访问来源统计周期", "Traffic period")} value={range} onChange={set}
      options={[{label:siteText("7 天", "7 days"),value:'week'}, {label:siteText("30 天", "30 days"),value:'month'}]}/>
  }>
    <RankChart label={siteText("来源访问量", "Visits by source")} data={[siteText("自然搜索", "Organic"),siteText("直接访问", "Direct"),siteText("社区分享", "Community"),siteText("内容推荐", "Referrals")].map((label,i) => ({label, value:values[i]}))}/>
  </Panel>;
}

export function HomeShowcase({ onSearch }: { onSearch: (term: string) => void }) {
  const [paused, setPaused] = useState(false);
  return <section className="home-samples" aria-label={siteText("组件体验", "Explore components")}>
    <button className="sample-toggle squircle" type="button" onClick={() => setPaused(!paused)}>
      <Icon name={paused ? 'play' : 'pause'} size={14} animated/>{paused ? siteText("继续滚动", "Resume scrolling") : siteText("暂停滚动", "Pause scrolling")}
    </button>
    <ShowcaseRow label={siteText("智能输入、数据与设置", "Input, data and settings")} anchor="sender" speed={-25} paused={paused}>
      <UsageDemo/>
      <Finder onSearch={onSearch}/>
      <WorldDemo/>
      <Notifications/>
      <Activity/>
      <Panel name="Bubble" title={siteText("会议助手", "Meeting assistant")} to="bubble" action={<Icon name="chat" size={17}/>}>
        <div className="sample-chat">
          <Bubble speaker="user">{siteText("整理一下本周的会议记录", "Summarize this week’s notes")}</Bubble>
          <Bubble summary={siteText("已整理 2 项待办", "Two action items")} defaultOpen>
            <div>{siteText("周三确认开发排期", "Confirm dates Wednesday")}</div>
            <div>{siteText("周五评审交互原型", "Review prototype Friday")}</div>
          </Bubble>
        </div>
      </Panel>
      <FileDemo/>
    </ShowcaseRow>
    <ShowcaseRow label={siteText("团队协作、图表与工具", "Collaboration, charts and tools")} anchor="activity-calendar" speed={21} paused={paused}>
      <Panel name="BarChart" title={siteText("每周访问量", "Weekly visits")} to="bar-chart" action={<span>{siteText("人次", "visits")}</span>}>
        <BarChart label={siteText("每日访问量，单位人次", "Visits per day")} height={100} labels={[siteText("周一", "Mon"),siteText("周二", "Tue"),siteText("周三", "Wed"),siteText("周四", "Thu"),siteText("周五", "Fri"),siteText("周六", "Sat"),siteText("周日", "Sun")]}
          series={[{name:siteText("访问量", "Visits"), color:'var(--limi-chart-jade)', values:[155,92,185,134,218,280,207]}]}/>
      </Panel>
      <Team/>
      <article className="specimen squircle" data-sample="activity-calendar">
        <ActivityCalendar label={siteText("Token 活动", "Token activity")} year={2024} data={tokenActivity}
          title={<a className="specimen-link" href="#activity-calendar" aria-label={siteText("Token 活动，查看 ActivityCalendar 组件", "Token activity, view ActivityCalendar")}>{siteText("Token 活动", "Token activity")}</a>}/>
      </article>
      <Panel name="DonutChart" title={siteText("内容分布", "Content mix")} to="donut-chart" action={<span>{siteText("近 30 天", "Last 30 days")}</span>}>
        <DonutChart label={siteText("创作内容分布", "Content by type")} centerLabel={siteText("总作品", "Total")} innerRadius={.78}
          data={[{label:siteText("文档", "Docs"),value:524}, {label:siteText("图片", "Images"),value:316}, {label:siteText("视频", "Video"),value:154}, {label:siteText("音频", "Audio"),value:86}]}/>
      </Panel>
      <Tasks/>
      <Adjustments/>
      <Panel name="CodeBlock" title={siteText("快速接入", "Quick start")} to="code-block" action={<span>React</span>}>
        <CodeBlock filename="App.tsx" language="tsx" code={siteText("import { Button } from 'limiui'\n\nexport default function App() {\n  return <Button>开始</Button>\n}", "import { Button } from 'limiui'\n\nexport default function App() {\n  return <Button>Start</Button>\n}")}/>
      </Panel>
      <Channels/>
    </ShowcaseRow>
  </section>;
}
