import { siteText } from '../../language';
import { useState } from 'react';
import { Button, SegmentedControl } from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { KnotArt } from './art';
import { download, jump, Shell, Title, type SiteProps } from './shared';

const talks = [
  { time: '14:00', end: '14:30', type: siteText("主题演讲", "Keynote"), name: siteText("从第一行请求到一款 AI 产品", "From one request to an AI product"), speaker: siteText("刘舟", "Zhou Liu"), role: siteText("产品工程师", "Product engineer"), abstract: siteText("用一个会议助手拆解从原型验证、模型选择到交付首批用户的工程取舍。", "A meeting assistant case study covering prototypes, model choice and delivery.") },
  { time: '14:40', end: '15:20', type: siteText("动手实践", "Workshop"), name: siteText("搭一条可以回退的模型路由", "Model routing with fallback"), speaker: siteText("程言", "Yan Cheng"), role: siteText("基础设施工程师", "Infrastructure engineer"), abstract: siteText("现场模拟超时，观察请求如何根据延迟和预算切换到备用模型。", "Simulate a timeout and switch models based on latency and budget.") },
  { time: '15:30', end: '16:10', type: siteText("动手实践", "Workshop"), name: siteText("给智能体做一套看得懂的界面", "Designing clear agent interfaces"), speaker: siteText("许知", "Zhi Xu"), role: siteText("交互设计师", "Interaction designer"), abstract: siteText("把工具调用、授权、停止和重试连成可操作的界面，帮助用户在关键节点接手。", "Connect calls, approvals, stops and retries so users stay in control.") },
  { time: '16:20', end: '17:00', type: siteText("主题演讲", "Keynote"), name: siteText("让一次发布经得起下一次迭代", "Plan for the next release"), speaker: siteText("沈清", "Qing Shen"), role: siteText("研发负责人", "Engineering lead"), abstract: siteText("从一组真实使用场景出发，讨论如何维护评测集，衡量模型更新带来的体验变化。", "Use real scenarios to measure how model updates affect users.") },
];
// 北京时间转 UTC，事件 UID 保持稳定，重复导入时由日历工具归并。
const utc = (time: string) => '20270417T' + String(Number(time.slice(0,2))-8).padStart(2,'0') + time.slice(3) + '00Z';
export function calendar(selected: string[]) {
  const events = talks.filter(t => selected.includes(t.time)).flatMap(t => [
    'BEGIN:VEVENT','UID:limi-build-01-'+t.time.replace(':','')+'@example.com','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z',
    'DTSTART:'+utc(t.time),'DTEND:'+utc(t.end),'SUMMARY:'+t.name,'DESCRIPTION:Limi Build 01 · '+t.speaker+siteText(" · 演示日程", " · Sample agenda"),
    siteText("LOCATION:线上", "LOCATION:Online"),'END:VEVENT',
  ]);
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//LimiUI//Build 01//ZH',...events,'END:VCALENDAR',''].join('\r\n');
}
export function BuildDay(props: SiteProps) {
  const [filter, choose] = useState(siteText("全部", "All"));
  const [selected, set] = useState<string[]>([]);
  const picked = talks.filter(t=>selected.includes(t.time));
  const plan = () => jump('build-agenda');
  return <Shell {...props} id="build" links={[['build-agenda',siteText("活动议程", "Agenda")],['build-speakers',siteText("分享嘉宾", "Speakers")],['build-saved',siteText("我的日程", "My schedule")]]}
    action={siteText("选择场次", "Pick sessions")} onAction={plan} endTitle={siteText("留出一个下午，一起动手。", "An afternoon of building.")}
    questions={[
      [siteText("这场活动可以报名吗？", "Can I register?"),siteText("这是开发者活动的演示页面，活动、讲者和时间均为示例。加入日程只会在本页记录选择。", "This demo uses fictional sessions, speakers and times. Your selections stay on this page.")],
      [siteText("如何只保存我感兴趣的分享？", "How do I save sessions?"),siteText("在活动议程中点击每一场右侧的加号，在我的日程中确认后导出日历文件。筛选场次不会清空选择。", "Use the plus icon to add sessions, then export from My schedule. Filters preserve your choices.")],
      [siteText("怎么把日程导入手机日历？", "How do I import my schedule?"),siteText("下载 .ics 文件后，使用支持 iCalendar 的应用打开并确认导入。页面显示北京时间，设备按所在时区显示。", "Open the .ics file in a calendar app. Times here are in Beijing time. Your device converts them to local time.")],
    ]}>
    <section className="ls-build-poster">
      <div className="ls-width ls-split">
        <div className="ls-copy">
          <div className="ls-kicker">Developer Day　/　2027</div>
          <h1>Build<span>01</span></h1>
          <h2>{siteText("AI 产品开发者日", "AI Developer Day")}</h2>
          <p>{siteText("从模型路由到交互设计，四场分享，拆解一款 AI 产品的诞生。", "Four talks on building AI products, from model routing to interface design.")}</p>
          <div className="ls-actions">
            <Button size="hero" onClick={plan}>{siteText("安排我的日程", "Plan my day")}<Icon name="arrow" animated/></Button>
            <button type="button" className="ls-text" onClick={()=>jump('build-speakers')}>{siteText("认识讲者", "Speakers")}<Icon name="down" size={16} animated/></button>
          </div>
        </div>
        <KnotArt/>
      </div>
      <div className="ls-width ls-ticket">
        <strong>2027.04.17</strong><span>{siteText("14:00 – 17:00　北京", "14:00 – 17:00 Beijing")}</span><span>{siteText("线上活动 · 演示场", "Online · Demo")}</span>
        <i aria-hidden="true"/>
      </div>
    </section>
    {!props.showcase && <>
      <section className="ls-width ls-section" id="build-agenda" tabIndex={-1}>
        <div className="ls-between"><Title kicker="Program">{siteText("活动议程", "Agenda")}</Title>
          <SegmentedControl label={siteText("场次筛选", "Session filter")} value={filter} onChange={choose}
            options={[siteText("全部", "All"),siteText("主题演讲", "Keynote"),siteText("动手实践", "Workshop")].map(label=>({label,value:label}))}/></div>
        <div className="ls-talks">{talks.filter(t=>filter===siteText("全部", "All")||t.type===filter).map(t=>{
          const added = selected.includes(t.time);
          const action = added ? siteText("已加入", "Added") : siteText("加入日程", "Add session");
          return <article key={t.time}><time>{t.time}<small> — {t.end}</small></time>
            <div><small>{t.type}　/　{t.speaker}</small><h3>{t.name}</h3><p>{t.abstract}</p></div>
            <Button variant={added?'soft':'secondary'} aria-label={action + ' ' + t.name} aria-pressed={added}
              onClick={()=>set(added?selected.filter(s=>s!==t.time):[...selected,t.time])}>
              <Icon name={added?'check':'plus'} animated size={16}/><span>{action}</span>
            </Button>
          </article>;
        })}</div>
        <div className="ls-between ls-follow"><span role="status">{siteText("已选择", "Selected")} {selected.length} {siteText("场", "sessions")}</span>
          <button className="ls-text" onClick={()=>jump('build-saved')}>{siteText("查看我的日程", "My schedule")}<Icon name="arrow" animated size={16}/></button>
        </div>
      </section>
      <section className="ls-width ls-section" id="build-speakers" tabIndex={-1}>
        <Title kicker="Speakers">{siteText("分享嘉宾", "Speakers")}</Title>
        <div className="ls-guests">{talks.map((t,i)=><div key={t.time}>
          <span aria-hidden>{['LZ','CY','XZ','SQ'][i]}</span>
          <h3>{t.speaker}</h3><p>{t.role}</p>
        </div>)}</div>
      </section>
      <section className="ls-width ls-section ls-saved" id="build-saved" tabIndex={-1}>
        <Title kicker="My schedule">{siteText("我的日程", "My schedule")}</Title>
        <div>{picked.length ? <>
          {picked.map(t => <div className="ls-between" key={t.time}><time>{t.time}</time><strong>{t.name}</strong>
            <button type="button" aria-label={siteText("取消", "Cancel") + ' ' + t.name} className="ls-icon squircle" onClick={()=>set(selected.filter(s=>s!==t.time))}><Icon name="close" animated/></button>
          </div>)}
          <Button size="lg" onClick={()=>download('Limi-Build-01.ics',calendar(selected),'text/calendar')}><Icon name="calendar" size={16}/>{siteText("导出日历 ·", "Export calendar ·")} {picked.length} {siteText("场", "sessions")}</Button>
        </> : <Button variant="secondary" onClick={plan}>{siteText("选择感兴趣的场次", "Choose sessions")}<Icon name="arrow" size={16}/></Button>}</div>
      </section>
    </>}
  </Shell>;
}
