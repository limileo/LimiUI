import { siteText } from '../../language';
import { useEffect, useState } from 'react';
import { Button, Checkbox, SegmentedControl, Slider } from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { download, jump, Shell, Title, type SiteProps } from './shared';

const meetings = [
  {
    type: siteText("产品评审", "Product review"), title: siteText("移动端体验评审", "Mobile experience review"), people: [siteText("刘一", "Yi Liu"),siteText("陈然", "Ran Chen"),siteText("苏晓", "Xiao Su")],
    lines: [siteText("新手第一次打开应用，需要先填七项信息。", "New users have seven fields to fill in before they can start."),siteText("只保留名字和团队，其他信息延后再填。", "Let’s keep name and team and ask for the rest later."),siteText("我来做两步注册的原型，周五一起看。", "I’ll prototype a shorter signup for Friday.")],
    summary: siteText("首次注册只收集名字和团队。其余五项移至个人资料页，周五评审新版原型。", "Only ask for name and team at signup. Move five fields to the profile and review the prototype Friday."),
    tasks: [siteText("苏晓 · 周五前完成注册原型", "Xiao Su · Finish the signup prototype by Friday"),siteText("陈然 · 核对资料页的五个补充字段", "Ran Chen · Check the five profile fields")],
  },
  {
    type: siteText("客户访谈", "Customer interview"), title: siteText("工作室访谈 · 第三场", "Studio interview 3"), people: [siteText("沈清", "Qing Shen"),siteText("王畅", "Chang Wang"),siteText("刘一", "Yi Liu")],
    lines: [siteText("交付以后，你们一般怎么跟进客户反馈？", "How do you track feedback after delivery?"),siteText("大家都在群里留言。光是找回一张旧稿，就得翻半天。", "Everyone comments in chat. Finding an old draft takes ages."),siteText("下次试试把评论和版本放在一起。", "Let’s attach comments to specific versions next time.")],
    summary: siteText("客户在群聊中难以定位历史稿件。下一轮测试将把评论挂到具体版本上。", "Customers struggle to find drafts in group chats. Test comments linked to versions."),
    tasks: [siteText("刘一 · 准备带版本评论的样稿", "Yi Liu · Prepare a draft with comments"),siteText("沈清 · 邀约工作室参加下一轮测试", "Qing Shen · Invite the studio to the next test")],
  },
  {
    type: siteText("团队周会", "Team sync"), title: siteText("内容团队周会", "Content team sync"), people: [siteText("秦悦", "Yue Qin"),siteText("苏晓", "Xiao Su"),siteText("陈然", "Ran Chen")],
    lines: [siteText("下周的新品发布，还缺主图和一篇长文。", "We still need a hero image and an article for next week’s launch."),siteText("主图定稿了，今天把横版和竖版一起交付。", "The image is ready. I’ll send both formats today."),siteText("长文由我收尾，明天下午三点前发给你。", "I’ll finish the article by 3 PM tomorrow.")],
    summary: siteText("发布主图已定稿，今天交付两种尺寸。长文由陈然在明天下午三点前交付。", "Both image formats are due today. Ran Chen will submit the article by 3 PM tomorrow."),
    tasks: [siteText("苏晓 · 交付横竖版主图", "Xiao Su · Deliver both image formats"),siteText("陈然 · 明天 15:00 前提交长文", "Ran Chen · Submit the article by 3 PM tomorrow")],
  },
];
const bars = Array.from({length: 112}, (_, i) =>
  3 + 45 * (.25 + .75*Math.abs(Math.sin(1.79*i + Math.cos(i)))) * (.15 + .85*Math.pow(Math.sin(i*.134 + .6),2)));
function stamp(n: number) { return '00:' + String(Math.floor(n)).padStart(2,'0'); }

export function Notes(props: SiteProps) {
  const [type, choose] = useState(siteText("产品评审", "Product review"));
  const [tab, view] = useState(siteText("原文", "Transcript"));
  const [time, seek] = useState(12);
  const [playing, run] = useState(false);
  const [done, mark] = useState<string[]>([]);
  const [annual, bill] = useState(siteText("按年", "Yearly"));
  const meeting = meetings.find(m=>m.type === type)!;
  const active = Math.min(2, Math.floor(time / 8));
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => seek(t=>Math.min(24,t+.25)),250);
    return () => clearInterval(id);
  }, [playing]);
  useEffect(()=>{ if(time >= 24) run(false); },[time]);
  function openDemo() { jump('notes-demo'); }
  function save() {
    const { title, lines, people, summary, tasks } = meeting;
    const document = ['# '+title, siteText("## 结论", "## Decisions"), summary, siteText("## 行动项", "## Actions"),
      tasks.map(t=>'- ['+(done.includes(t)?'x':' ')+'] '+t).join('\n'), siteText("## 会议原文", "## Transcript"),
      ...lines.map((line,i)=>stamp(i*8)+'  '+people[i]+'　'+line)];
    download(title + '.md', document.join('\n\n'));
  }
  return <Shell {...props} id="notes" action={siteText("体验纪要", "Try notes")} onAction={openDemo}
    links={[['notes-demo',siteText("产品体验", "Demo")],['notes-use',siteText("使用场景", "Use cases")],['notes-pricing',siteText("方案价格", "Pricing")]]}
    endTitle={siteText("把讨论变成行动。", "Turn talk into action.")}
    questions={[
      [siteText("回放时会播放声音吗？", "Does replay include audio?"),siteText("这里用 24 秒的文字时间轴演示发言定位。点击任意一行或拖动时间轴，即可跳至对应片段。演示无需麦克风权限。", "This 24-second text demo has no sound. Select a line or scrub the timeline. No microphone access is required.")],
      [siteText("会议纪要包含哪些内容？", "What is in the notes?"),siteText("导出的 Markdown 包含决策摘要、带负责人的行动项和分段原文。勾选完成的任务也会保留完成状态。", "The Markdown export includes decisions, assigned tasks, completion status and the transcript.")],
      [siteText("这些记录会发到哪里？", "Where do my notes go?"),siteText("示例文字仅在本地运行，不会上传。切换场景保留本页的勾选状态，离开页面前可下载纪要。", "This sample runs locally. Your selections stay on this page. Download the notes before leaving.")],
    ]}>
    <section className="ls-width ls-notes-lead">
      <div className="ls-copy">
        <small className="ls-kicker"><i />AI Meeting Notes</small>
        <h1>{siteText("专心开会，", "Stay focused.")}<br/>{siteText("散会就有纪要。", "Get the notes.")}</h1>
        <p>{siteText("从逐字记录到决策摘要，再到每个人的下一步。让每个结论都能回到发言现场。", "Go from transcript to decisions and tasks. Jump back to what each person said.")}</p>
        <div className="ls-actions">
          <Button size="hero" onClick={()=>{view(siteText("原文", "Transcript"));if(time===24)seek(0);run(!playing);openDemo();}}>
            <Icon name={playing?'pause':'play'} animated size={16}/>{playing?siteText("暂停回放", "Pause replay"):siteText("回放转写", "Replay")}
          </Button>
          <Button variant="secondary" size="hero" onClick={()=>{view(siteText("纪要", "Notes"));run(false);openDemo();}}>{siteText("查看纪要", "View notes")}</Button>
        </div>
      </div>
      <div className="ls-recorder-wrap">
        <div className="ls-recorder squircle" tabIndex={-1} id="notes-demo">
          <div className="ls-between">
            <strong>{meeting.title}</strong>
            <button type="button" onClick={save} className="ls-icon squircle" aria-label={siteText("下载当前会议纪要", "Download meeting notes")}><Icon name="download" size={18} animated/></button>
          </div>
          <div className="ls-player">
            <button className="ls-play" aria-label={playing?siteText("暂停文字回放", "Pause transcript"):siteText("开始文字回放", "Play transcript")} onClick={()=>{view(siteText("原文", "Transcript"));if(time===24)seek(0);run(!playing);}}>
              <Icon name={playing?'pause':'play'} size={17} animated/>
            </button>
            <div className="ls-wave" aria-hidden>{bars.map((height,i)=><i key={i} style={{height,opacity:i/bars.length<=time/24?1:.18}}/>)}</div>
            <span>{stamp(time)}</span>
          </div>
          <Slider aria-label={siteText("跳转到发言时间", "Jump to speaker")} formatValue={stamp} min={0} max={24} step={.25} value={time}
            onValueChange={t=>{seek(t);view(siteText("原文", "Transcript"));}} showTooltip={false}/>
          <SegmentedControl label={siteText("会议内容", "Meeting")} value={tab} onChange={v=>{view(v);run(false)}}
            options={[siteText("原文", "Transcript"),siteText("纪要", "Notes"),siteText("待办", "Tasks")].map(label=>({label,value:label}))}/>
          <div className="ls-transcript" key={tab+type}>
            {tab === siteText("原文", "Transcript") ? meeting.lines.map((line,i)=>
              <button type="button" key={line} className="squircle" aria-current={i===active?'true':undefined} onClick={()=>seek(i*8)}>
                <b>{meeting.people[i][0]}</b><span><strong>{meeting.people[i]}</strong><time>{stamp(i*8)}</time><br/>{line}</span>
              </button>) : tab===siteText("纪要", "Notes") ? <>
                <h3>{siteText("会议结论", "Decisions")}</h3><p>{meeting.summary}</p>
                <button type="button" className="ls-text" onClick={()=>view(siteText("待办", "Tasks"))}>{siteText("查看两项待办", "View two tasks")}<Icon name="arrow" animated size={15}/></button>
              </> : <>
                <h3>{siteText("行动项 ·", "Actions ·")} {meeting.tasks.filter(t=>done.includes(t)).length} / 2</h3>
                {meeting.tasks.map(t=><Checkbox key={t} label={t} checked={done.includes(t)}
                  onChange={e=>mark(e.target.checked?[...done,t]:done.filter(x=>x!==t))}/>)}
              </>}
          </div>
          <div className="ls-between ls-record-bottom"><span>{siteText("文字回放 · 24 秒", "Text replay · 24s")}</span>
            <button type="button" className="ls-text" onClick={save}>{siteText("导出纪要", "Export notes")}<Icon name="download" size={15} animated/></button>
          </div>
        </div>
      </div>
    </section>
    {!props.showcase && <>
      <section className="ls-section ls-width" id="notes-use" tabIndex={-1}>
        <Title kicker="Use cases">{siteText("试试你的下一场会议", "Try your next meeting")}</Title>
        <div className="ls-use">{meetings.map((m,i)=>
          <button key={m.type} className="squircle" aria-pressed={type===m.type} onClick={()=>{choose(m.type);view(siteText("原文", "Transcript"));run(false);seek(0);openDemo();}}>
            <div className="ls-between"><Icon name={i===0?'layers':i===1?'mic':'users'} size={24} animated/><Icon name="arrow" size={18} animated/></div>
            <h3>{m.type}</h3><p>{m.summary}</p>
          </button>)}</div>
      </section>
      <section className="ls-section ls-width" id="notes-pricing" tabIndex={-1}>
        <div className="ls-between"><Title kicker="Plans">{siteText("选择适合的记录时长", "Choose your minutes")}</Title>
          <SegmentedControl label={siteText("结算周期", "Billing cycle")} value={annual} onChange={bill} options={[siteText("按月", "Monthly"),siteText("按年", "Yearly")].map(label=>({label,value:label}))}/>
        </div>
        <div className="ls-plans">{[[siteText("个人版", "Personal"),0,siteText("每月 120 分钟", "120 minutes a month"),siteText("发言定位与纪要导出", "Speaker timeline and exports")],[siteText("专业版", "Pro"),29,siteText("每月 2,000 分钟", "2,000 minutes a month"),siteText("多语种转写与自定义词库", "Multilingual transcripts and glossary")],[siteText("团队版", "Team"),59,siteText("每席每月 5,000 分钟", "5,000 minutes per seat each month"),siteText("共享空间与成员权限", "Shared workspace and permissions")]].map(([name,price,usage,feature])=>
          <div key={name} className="squircle"><h3>{name}</h3><output>¥{Number(price)*(annual===siteText("按年", "Yearly")?10:1)}</output> {siteText("/ 人 /", "/ seat /")} {annual===siteText("按年", "Yearly")?siteText("年", "year"):siteText("月", "month")}
            <p>{usage}<br/>{feature}</p></div>)}</div>
        <small>{siteText("示例价格，年付按 10 个月计算。模板不包含支付服务。", "Sample prices. Annual billing covers ten months. Payments are not included.")}</small>
      </section>
    </>}
  </Shell>;
}
