import { siteText } from './language';
import { useEffect, useRef, useState } from 'react';
import { ChatStarter } from './apps/chat';
import { Sites } from './apps/sites/sites';
import { sites, flows, dashboards } from './template-catalog';
import { isSite, type SiteId } from './apps/sites/pages';
import { Workflow } from './apps/workflow/workflow';
import { isWorkflow, type WorkflowId } from './apps/workflow/pages';
import { Dashboard } from './apps/dashboard/dashboard';
import { isPage, type PageId } from './apps/dashboard/data';
import { InterviewDesk } from './apps/interviews';
import { Illustration, SegmentedControl, buttonClassName, type IllustrationName } from '@/components/ui';
import { Download, Icon } from './shared';
import { entries } from './catalog';
import { blockCatalog } from './products';
import { artCount } from './illustrations';
import { KeyBoard } from './home-keys';
import { HomeHeadline } from './home-headline';
import { HomeStudio } from './home-studio';
import { HomeShowcase } from './home-showcase';
import { SiteFooter, type ThemeProps } from './site-footer';
import { version } from './package.json';
import Compare from './blocks/compare';
import Composer from './blocks/composer';
import Trend from './blocks/trend';

declare const UI_SITES: string;
declare const UI_SITES_NAME: string;
declare const UI_LICENSE: string;
declare const UI_NOTICES: string;
declare const UI_INTERVIEWS: string;
declare const UI_INTERVIEWS_NAME: string;
declare const UI_STARTER: string;
declare const UI_WORKFLOW:string;
declare const UI_WORKFLOW_NAME:string;
declare const UI_DASHBOARD: string;
declare const UI_DASHBOARD_NAME: string;
declare const UI_STARTER_NAME: string;

function Link({ to, label, primary = false }: { to: string; label: string; primary?: boolean }) {
  return <a className={buttonClassName({ variant: primary ? 'primary' : 'secondary', size: 'lg' })} href={'#' + to}>
    {label}<Icon name="arrow" size={16} />
  </a>;
}

const picks = [
  { name: siteText("智能输入面板", "AI composer"), id: 'composer', Demo: Composer },
  { name: siteText("调用趋势", "Call trend"), id: 'trend', Demo: Trend },
  { name: siteText("回答对比", "Compare answers"), id: 'compare', Demo: Compare },
];
const moods: { name: IllustrationName; title: string; detail: string }[] = [
  { name: 'search', title: siteText("连地毯下面也找过了。", "We even looked under the rug."), detail: siteText("换个关键词试试。", "Try another keyword.") },
  { name: 'complete', title: siteText("待办清空，趁它不注意。", "Nothing left on the list."), detail: siteText("去喝杯咖啡吧。", "Time for a coffee.") },
  { name: 'calendar', title: siteText("日历今天很懂事。", "Your day is wide open."), detail: siteText("没有会议，留点时间给自己。", "No meetings today. Take some time for yourself.") },
];

const featured = [
  [sites[0], dashboards[0], sites[2]],
  [sites[1], flows[0], sites[3]],
  [flows[1], dashboards[1], flows[2]],
  [{id: 'chat', title: siteText("对话助手", "Chat assistant")}, dashboards[2], {id: 'research', title: siteText("资料研究工作台", "Research workspace")}],
] as const;
const templateCount = sites.length + flows.length + dashboards.length + 2;

function FeaturedTemplates() {
  const [page, turn] = useState(0);
  return <section className="store-section home-templates">
    <div className="store-row">
      <h2>{siteText("精选模板", "Featured templates")}</h2>
      <div className="market-actions">
        <button type="button" className="icon-btn squircle" aria-label={siteText("上一组模板", "Previous templates")} onClick={() => turn(i => (i + featured.length - 1) % featured.length)}>
          <Icon name="right" size={17}/>
        </button>
        <button type="button" className="icon-btn squircle" aria-label={siteText("下一组模板", "Next templates")} onClick={() => turn(i => (i+1) % featured.length)}>
          <Icon name="right" size={17}/>
        </button>
      </div>
    </div>
    <div className="home-collection" aria-live="polite">
      {featured[page].map(({id, title}) => <article key={id}>
        <TemplateWindow mode={id} rounded/>
        <a href={'#templates/' + id} className="specimen-link">
          <strong>{title}{isPage(id) ? siteText("看板", " dashboard") : ''}</strong>
        </a>
      </article>)}
    </div>
  </section>;
}

function Home({ onSearch }: { onSearch: (query: string) => void }) {
  const [mood, changeMood] = useState(0);
  const item = moods[mood];
  return <>
    <section className="store-hero">
      <div className="hero-copy">
        <a className="store-kicker squircle" href="#blocks/composer">
          <span>v{version}</span>{siteText("体验智能输入栏", "Try the AI composer")} <Icon name="right" size={13}/>
        </a>
        <HomeHeadline/>
        <div className="hero-signals">
          <a href="#components">{entries.length} {siteText("个组件", "components")}</a>
          <a href="#blocks">{blockCatalog.length} {siteText("个组合模块", "blocks")}</a>
          <a href="#templates">{templateCount} {siteText("套应用模板", "templates")}</a>
        </div>
        <div className="market-actions">
          <Link primary to="components" label={siteText("浏览组件", "Browse components")}/>
          <a className={buttonClassName({variant:'secondary',size:'lg'})} href="#guide">
            <Icon name="book" size={17} animated/>{siteText("快速开始", "Quick start")}
          </a>
        </div>
      </div>
      <KeyBoard side="left"/>
      <KeyBoard side="right"/>
    </section>
    <HomeShowcase onSearch={onSearch}/>
    <FeaturedTemplates/>
    <HomeStudio/>
    <section className="store-section home-blocks">
      <div className="store-row"><h2>{siteText("组合模块", "Blocks")}</h2>
        <a href="#blocks" className="market-text">{siteText("全部", "All")} {blockCatalog.length}{siteText(" 个", "")} <Icon name="arrow" size={16} /></a></div>
      <div className="store-picks">{picks.map(({ name, id, Demo }) => <div className="pick squircle" key={id}>
        <a className="store-row" href={'#blocks/' + id}><strong>{name}</strong><Icon name="arrow" size={17} /></a>
        <div className="pick-show"><Demo /></div>
      </div>)}</div>
    </section>
    <section className="mood-section">
      <div>
        <h2>{siteText("留白，也有表情。", "A little character.")}</h2>
        <p>{siteText("一个悬浮助手，", "One assistant, ")}{artCount} {siteText("种小场面。", " scenes.")}<br />{siteText("用一次眨眼，接住用户扑空的瞬间。", "A friendly face for every empty state.")}</p>
        <Link to="illustrations" label={siteText("浏览插画库", "Browse illustrations")} />
      </div>
      <button type="button" className="mood-stage squircle" onClick={() => changeMood((mood + 1) % moods.length)} aria-label={[siteText("换一个助手场景", "Change scene"), item.title, item.detail].join(' ')}>
        <Illustration key={item.name} name={item.name} size={210} />
        <strong aria-live="polite">{item.title}</strong><small>{item.detail}</small><Icon name="reset" />
      </button>
    </section>
    <section className="store-end"><h2>{siteText("把 LimiUI 用到你的项目里。", "Build with LimiUI")}</h2>
      <p>{siteText("支持 React 18 和 19，提供 TypeScript 类型声明与深浅两套主题。", "React 18 and 19, TypeScript declarations, light and dark themes.")}</p>
      <div className="market-actions"><Download/><Link to="guide" label={siteText("查看接入文档", "Read the docs")} /></div>
    </section>
  </>;
}

export function StarterDownload() {
  return <a href={UI_STARTER} download={UI_STARTER_NAME} className={buttonClassName({ variant: 'secondary', size: 'lg' })}>
    <Icon name="download" size={16} />{siteText("下载起步项目", "Get starter")}</a>;
}
function TemplateWindow({ mode, rounded }: { mode: 'chat' | 'research' | PageId | WorkflowId | SiteId; rounded?: boolean }) {
  const frame = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    const node = frame.current!;
    const size = () => node.style.setProperty('--kit-scale', String(node.clientWidth / 1280));
    size();
    const observer = new ResizeObserver(size);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (visible) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) setVisible(true);
    }, { rootMargin: '240px' });
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, [visible]);
  return <div className={rounded ? 'kit-preview squircle' : 'kit-preview'}>
    <div className="kit-window squircle" ref={frame}>
      <div inert aria-hidden="true" className="kit-screen">
        {visible && (isSite(mode) ? <Sites page={mode} showcase /> : isWorkflow(mode)? <Workflow page={mode} showcase/> : isPage(mode) ? <Dashboard page={mode} showcase /> : mode === 'chat' ? <ChatStarter showcase /> : <InterviewDesk showcase />)}
      </div>
      <a className="kit-open" aria-label={isSite(mode)?siteText("打开", "Open ")+sites.find(p=>p.id===mode)!.title:isWorkflow(mode)?siteText("打开", "Open ")+flows.find(p=>p.id===mode)!.title:isPage(mode) ? siteText("打开", "Open ")+dashboards.find(p=>p.id===mode)!.title+siteText("看板", " dashboard") : mode === 'chat' ? siteText("打开对话助手", "Open chat assistant") : siteText("打开资料研究工作台", "Open research desk")} href={'#templates/' + mode} />
    </div>
  </div>;
}

function Templates() {
  const [group, setGroup] = useState('all');
  const details = {
    usage: ['AI Usage',siteText("请求趋势与模型份额", "Request volume and model share"),siteText("分时热力图与延迟排行", "Hourly heatmap and latency ranking")],
    growth: ['Growth',siteText("访客到付费的四步漏斗", "Four steps from visitor to customer"),siteText("获客质量散点图与渠道排行", "Compare acquisition quality by channel")],
    revenue: ['Revenue',siteText("按方案堆叠或跨周期比较", "Stack plans or compare periods"),siteText("新购与续费走势", "New sales and renewals")],
  };
  return <>
    <div className="store-intro kit-intro"><h1>{siteText("应用模板", "Templates")}</h1><p>{siteText("从产品主页、着陆页到 AI 工作台。点击预览体验完整页面，也可以下载源码，在本地继续设计。", "Explore full product sites, landing pages and AI workspaces. Open a live preview or download a project.")}</p></div>
    <div className="kit-filter">
      <SegmentedControl label={siteText("模板分类", "Template categories")} value={group} onChange={setGroup} options={[
        {value:'all',label:siteText("全部 12", "All 12")},{value:'product',label:siteText("产品主页 2", "Sites 2")},{value:'landing',label:siteText("着陆页 2", "Landing 2")},
        {value:'workflow',label:siteText("AI 工作流 3", "Workflows 3")},{value:'dashboards',label:siteText("数据看板 3", "Dashboards 3")},{value:'ai',label:siteText("AI 工作区 2", "AI apps 2")},
      ]}/>
      <a className="market-text" href="#components/charts"><Icon name="bars" size={16} animated/>{siteText("浏览图表组件", "Explore charts")} <Icon name="arrow" size={14}/></a>
    </div>
    <div className="kit-shelf">
      {sites.filter(site=>group==='all'||group===site.type).map(site=>
        <article className="kit-info squircle" key={site.id}>
          <TemplateWindow mode={site.id}/>
          <div className="kit-copy"><small>{site.brand}　{siteText("/　免费", "/ Free")}</small><h2>{site.title}</h2>
            <p>{site.description}</p>
            <ul>{site.features.map(item=><li key={item}>{item}</li>)}</ul>
            <div className="market-actions"><Link primary to={'templates/'+site.id} label={siteText("预览整页", "Preview")}/>
              <a href={UI_SITES} download={UI_SITES_NAME} className={buttonClassName({variant:'secondary', size:'lg'})}>
                <Icon name="download" size={16}/>{siteText("下载四套网页", "Download 4 sites")}</a>
            </div>
          </div>
        </article>)}

      {(group==='all'||group==='workflow') && flows.map(d=><article className="kit-info squircle" key={d.id}>
        <TemplateWindow mode={d.id}/>
        <div className="kit-copy"><small>{d.name}　{siteText("/　免费", "/ Free")}</small><h2>{d.title}</h2>
          <p>{d.description}</p>
          <ul>{d.features.map(f=><li key={f}>{f}</li>)}</ul>
          <div className="market-actions"><Link primary to={'templates/'+d.id} label={siteText("进入工作台", "Open workspace")}/>
          <a href={UI_WORKFLOW} download={UI_WORKFLOW_NAME} className={buttonClassName({variant:'secondary',size:'lg'})}>
            <Icon name="download" size={16}/>{siteText("下载三套工作流", "Download 3 workflows")}</a></div>
        </div>
      </article>)}
      {(group==='all'||group==='dashboards') && dashboards.map(d=><article className="kit-info squircle" key={d.id}>
        <TemplateWindow mode={d.id}/>
        <div className="kit-copy"><small>{details[d.id][0]} {siteText("Dashboard　/　免费", "Dashboard / Free")}</small><h2>{d.title}{siteText("看板", " dashboard")}</h2>
          <p>{d.description}</p>
          <ul><li>{details[d.id][1]}</li><li>{details[d.id][2]}</li><li>{siteText("每日明细与 CSV 导出", "Daily detail and CSV export")}</li></ul>
          <div className="market-actions"><Link primary to={'templates/'+d.id} label={siteText("进入看板", "Open dashboard")}/>
          <a href={UI_DASHBOARD} download={UI_DASHBOARD_NAME} className={buttonClassName({variant:'secondary',size:'lg'})}>
            <Icon name="download" size={16}/>{siteText("下载三套看板", "Download 3 dashboards")}</a></div>
        </div>
      </article>)}
      {(group==='all'||group==='ai') && <>
      <article className="kit-info squircle">
        <TemplateWindow mode="chat" />
        <div className="kit-copy"><small>{siteText("Chat Starter　/　免费", "Chat Starter / Free")}</small><h2>{siteText("对话助手", "Chat assistant")}</h2>
          <p>{siteText("打开「春日咖啡上新企划」，边聊边改文稿。把不同版本留在同一段对话里，定稿后导出 Markdown。", "Edit a spring coffee campaign while you chat. Keep drafts together and export the final version as Markdown.")}</p>
          <ul><li>{siteText("多会话搜索与收藏", "Search and star chats")}</li><li>{siteText("提示词库与文稿编辑", "Prompt library and text editor")}</li><li>{siteText("可独立运行的 React 工程", "Standalone React project")}</li></ul>
          <div className="market-actions"><Link primary to="templates/chat" label={siteText("进入对话", "Open chat")} /><StarterDownload /></div>
        </div>
      </article>
      <article className="kit-info squircle">
        <TemplateWindow mode="research" />
        <div className="kit-copy"><small>{siteText("Interview Desk　/　开源示例", "Interview Desk / Open source")}</small><h2>{siteText("资料研究工作台", "Research workspace")}</h2>
          <p>{siteText("从访谈报告的高频需求定位原文，记下判断并导出。使用 8 份模拟访谈体验完整流程。", "Trace recurring requests back to the transcript, save notes and export the report. Try it with eight sample interviews.")}</p>
          <ul><li>{siteText("单次读取授权与流式输出", "One-time access and streaming")}</li><li>{siteText("主题统计与原文核对", "Theme counts with source excerpts")}</li><li>{siteText("研究笔记与报告库", "Notes and saved reports")}</li></ul>
          <div className="market-actions"><Link primary to="templates/research" label={siteText("体验工作台", "Open workspace")} /><a href={UI_INTERVIEWS} download={UI_INTERVIEWS_NAME} className={buttonClassName({ variant: 'secondary', size: 'lg' })}><Icon name="download" size={16}/>{siteText("下载访谈示例", "Download project")}</a></div>
        </div>
      </article></>}
    </div>
    <div className="store-note"><strong>{siteText("本地运行", "Run locally")}</strong><p>{siteText("产品主页和着陆页共用一个 React 工程，AI 工作流与数据看板各提供一个工程。解压后打开", "Sites, workflows and dashboards come in three separate React projects. Unzip and open ")} <code>index.html</code> {siteText("即可离线查看。解压对话助手或访谈示例后，在目录内使用 Node.js 22 运行", " for offline previews. For the two chat projects, use Node.js 22 to run ")} <code>node server.mjs</code>{siteText("。默认本地演示，无需密钥。外部模型接入方式见工程 README。", ". Demos need no API key. See each README for model integration.")}</p></div>
  </>;
}

function Plans() {
  return <>
    <div className="store-intro"><h1>{siteText("版本与授权", "Licensing")}</h1><p>{siteText("组件、文档与示例工程采用 MIT 许可。", "Components, docs and examples are available under the MIT license.")}</p></div>
    <div className="kit-grid">
      <article className="kit-info squircle"><div className="kit-copy">
        <small>Core</small><h2>{siteText("LimiUI 组件库", "LimiUI library")}</h2>
        <p>{siteText("组件、组合模块、设计变量、动效规范、插画、四套产品与活动网页、三套 AI 工作流、三套数据看板与聊天起步项目。使用和分发时请保留随包提供的许可及相关声明。", "Components, blocks, tokens, motion guidelines, illustrations, four sites, three workflows and three dashboards.")}</p>
        <div className="market-actions"><Download /><Link to="guide" label={siteText("查看文档", "Read docs")} /></div>
      </div></article>
      <article className="kit-info squircle"><div className="kit-copy">
        <small>Interview Desk</small><h2>{siteText("资料研究工作台", "Research workspace")}</h2><p>{siteText("使用 8 份模拟访谈，体验单次授权、流式分析、原文核对和报告导出。模板页提供完整源码和运行说明。", "Try access approval, live analysis, source checking and export with eight sample interviews.")}</p>
        <Link primary to="templates/research" label={siteText("体验工作台", "Open workspace")} />
      </div></article>
    </div>
    <section className="store-note"><strong>{siteText("独立工程里有什么？", "What’s included?")}</strong>
      <div className="kit-specs">
        <div><h3>{siteText("运行环境", "Environment")}</h3><p>{siteText("Node.js 22，React 19，TypeScript。附预构建页面和本地组件包，可直接启动。", "Node.js 22, React 19 and TypeScript. Includes prebuilt pages and a local package.")}</p></div>
        <div><h3>{siteText("业务接入", "Integration")}</h3><p>{siteText("包含 TSX、样式、演示数据、服务适配器和本地测试。替换模型与存储时可沿用事件格式。", "Source, styles, sample data, service adapters and tests. Keep the event format when connecting your model or storage.")}</p></div>
        <div><h3>{siteText("使用范围", "License")}</h3><p>{siteText("再分发时请保留随包提供的版权与许可声明。第三方依赖和数据的来源见 THIRD_PARTY_NOTICES.md。", "Keep the included copyright and license notices. See THIRD_PARTY_NOTICES.md for dependencies and data sources.")}</p></div>
      </div>
      <div className="market-actions">
        <a className="market-text" href={UI_LICENSE} download="LICENSE.txt">{siteText("MIT 许可", "MIT license")} <Icon name="download" /></a>
        <a className="market-text" href={UI_NOTICES} download="THIRD_PARTY_NOTICES.md">{siteText("第三方声明", "Notices")} <Icon name="download" /></a>
        <a className="market-text" href="#changelog">{siteText("版本记录", "Releases")} <Icon name="arrow" /></a>
        <a className="market-text" href="#templates">{siteText("查看模板", "Templates")} <Icon name="arrow" /></a></div>
    </section>
    <div className="store-note"><strong>{siteText("数据与服务", "Data and services")}</strong><p>{siteText("演示使用本地数据和确定性回复。独立项目可选接入模型，相关模型用量、业务账号、资料权限和存储由接入方管理。", "Demos use local data and predefined replies. Projects can connect to a model. Your application handles accounts, access and billing.")}</p></div>
  </>;
}

export function Market({ page, onSearch, ...theme }: ThemeProps & { page: string; onSearch: (query: string) => void }) {
  return <>
    <main className={page === 'home' ? 'store store-home' : 'store'}>
      {page === 'plans' ? <Plans /> : page === 'templates' ? <Templates /> : <Home onSearch={onSearch} />}
    </main>
    <SiteFooter {...theme} />
  </>;
}
