import { isEnglish, siteLocale, siteText } from './language';
import { LanguagePicker } from './language-picker';
import { ProjectLink, ProjectLinks, useGitHubStars } from './project-links';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { LimiProvider, Button, Dialog, Drawer, Empty, SearchField, Select, SidebarLayout, Table } from '@/components/ui';
import type { IconName } from '@/components/ui/icons';
import { useSlidingIndicator } from '../src/components/ui/indicator';
import { artCount, artKeywords, ArtFiles, DownloadArt, Illustrations } from './illustrations';
import { IconGuide, iconPage } from './icon-guide';
import { Motion } from './motion';
import { Layers } from './art';
import { BrandLogo } from './apps/mark';
import { groups, entries, type Entry, type Example } from './catalog';
import { Guide, TokenIndex, Tokens } from './reference';
import { Icon, Source } from './shared';
import { Lab, Changes } from './lab';
import { blockCatalog, blockSummary, canonicalRoute, destinations, pathFor, positionPage, routeFor, tasks } from './products';
import { siteHref, routePath } from './site-path';
import { Market } from './market';
import type { ThemeMode } from './site-footer';
import { Sites } from './apps/sites/sites';
import { isSite } from './apps/sites/pages';
import { Workflow } from './apps/workflow/workflow';
import { isWorkflow } from './apps/workflow/pages';
import { Dashboard } from './apps/dashboard/dashboard';
import { isPage } from './apps/dashboard/data';
import { ChatStarter } from './apps/chat';
import { InterviewDesk } from './apps/interviews';
import { displayName, version } from './package.json';
import { PlaygroundPage } from './live/playground';

const online = document.documentElement.hasAttribute('data-site');
const sidebarPages = [
  { id: 'components', title: siteText("组件总览", "Components"), icon: 'grid', description: siteText(`极简于形，精致于微。${entries.length} 个 React 组件，覆盖基础控件、AI 对话、数据可视化与科技动效。`, `Explore ${entries.length} React components for forms, AI chat, charts and motion.`) },
  { id: 'guide', title: siteText("快速接入", "Quick start"), icon: 'book', description: siteText("把 LimiUI 安装到你的 React 项目。组件库只依赖 React，样式可独立使用。", "Install LimiUI in your React project and load the styles you need.") },
  ...(online ? [{ id: 'playground', title: siteText('在线编辑器', 'Playground'), icon: 'code', description: siteText('编辑 React 示例，实时预览组件效果。', 'Edit React examples and preview components live.') }] as const : []),
  { id: 'tokens', title: siteText("设计规范", "Design"), icon: 'palette', description: siteText("从组件的实际用法查找设计变量，切换深浅主题，对照尺寸、颜色和交互状态。", "Explore tokens, dimensions, colors and interaction states in light and dark themes.") },
  { id: 'motion', title: siteText("动效规范", "Motion"), icon: 'motion', description: siteText("Limi Motion 定义了交互时长与缓动曲线。拖动时间轴比较曲线，或直接操作组件感受响应速度。", "Compare Limi Motion easing curves on the timeline or try the controls.") },
  { id: 'illustrations', title: siteText("插画库", "Illustrations"), icon: 'picture', description: siteText(`悬浮助手与 ${artCount} 个空状态。选择场景预览微动效、复制组件代码或下载 SVG。`, `Meet the assistant in ${artCount} empty states. Preview animations, copy React code or download SVGs.`) },
  iconPage,
] as const;
const blocksPage = { id: 'blocks', title: siteText("组合模块", "Blocks"), icon: 'layers', description: blockSummary } as const;
const pages = [
  ...sidebarPages,
  blocksPage,
  { id: 'templates', title: siteText("应用模板", "Templates"), description: siteText("产品主页、着陆页、AI 工作流、数据看板与 AI 工作区。", "Product sites, landing pages, AI workflows, dashboards and workspaces.") },
  { id: 'tasks', title: siteText("按任务查找", "By task"), description: siteText("从具体问题找到交互示例、相关组件和接入要点。", "Find examples, related components and implementation tips for a specific task.") },
  { id: 'changelog', title: siteText("更新日志", "Changelog"), description: siteText("查看新增内容、兼容性和迁移方法。", "See what’s new, check compatibility and plan your upgrade.") },
] as const;
function categoryLink(id: string, icon: IconName) {
  return { id: 'components/' + id, title: groups.find(group => group.id === id)!.title, icon };
}
const sidebarLinks = [
  ...sidebarPages,
  categoryLink('ai', 'chat'),
  blocksPage,
  categoryLink('charts', 'bars'),
  categoryLink('scenes', 'globe'),
];
const ai = groups.find(group => group.id === 'ai')!;
const aliases: Record<string, string> = {
  'components/ai': 'AI chat',
  icons: 'icons 图标集 SVG 线性图标 文档图标 文件图标 PDF DOCX',
  'date-picker': '日期选择器 日历 年月 时间 预约 排期 calendar date picker',
  blocks: '组合示例 交互配方 recipes',
  'blocks/chat': '聊天 思考 工具授权 流式对话 Chat 源码示例',
  'blocks/filters': '表格筛选 Filters 源码示例',
  'blocks/fields': '表单验证 Fields 源码示例',
  'blocks/toggles': '开关设置 Toggles 源码示例',
  'templates/gateway': '产品主页 产品首页 官网 接口 地球 API Gateway',
  'templates/notes': '产品主页 产品首页 官网 会议 语音 转写 Notes',
  'templates/vault': '着陆页 落地页 企业 知识库 Vault',
  'templates/build': '着陆页 落地页 开发者大会 活动 日程 Build',
  'templates/chat': 'AI 对话 聊天 Chat',
  bubble: 'AI 对话 聊天',
  sender: 'AI 对话 消息输入',
  'permission-picker': '权限选择 只读 工作区 完全访问 授权 permission',
  'reasoning-picker': '推理强度 思考深度 模型选择 reasoning effort',
  'voice-input': '语音按钮 麦克风 录音 听写 转写 mic',
  'blocks/composer': '输入框 智能输入栏 工作区 设备 项目目录 会话权限 模型选择 推理强度 语音 附件',
  'composer-workspace': '工作区栏 设备 此计算机 项目 文件夹 目录 沙盒 输入框 上下文 composer workspace',
  'composer-attachments': '文件上传 输入框附件 预览 缩略图 批量 粘贴 拖放 上传进度 多模态 composer attachments',
  attachments: '文件上传 添加附件 Upload files',
  'blocks/queue': '文件上传 失败重试',
  'templates/writing': 'Writing Studio 智能写作 改写 版本 导出',
  'templates/agent': 'Agent Workspace 智能体 研究 计划 执行 授权',
  'templates/analytics': 'AI Analytics 智能分析 指标 归因 对照期',
  'templates/usage': '数据看板 Dashboard 统计 监控 面板 数据可视化 图表',
  'activity-calendar': 'Token 活动日历 活动热力图 年度用量 贡献图 打卡 每周 累计总量',
  'templates/growth': '数据看板 Dashboard 增长 漏斗 分析',
  'templates/revenue': '数据看板 Dashboard 营收 订阅 数据',
  'dot-globe': '科技动效 地球 全球连接 点阵 航线 背景 globe earth',
  'particle-wave': '科技动效 点阵 波浪 粒子 背景 wave',
  'orbit-core': '科技动效 球体 卫星 轨道 背景 orbit',
  'beam-flow': '科技动效 数据流 汇流 光束 路由 背景 beam',
  illustration: '插画库 悬浮助手 智能体 面屏 assistant 404 断网 ' + artKeywords,
  empty: '空白 缺省页 无数据 empty state',
  thinking: '推理中 加载中 reasoning',
  'thought-chain': '思维链 推理链 思考过程 chainofthought',
  'tool-approval': '工具确认 人工审批',
  'streaming-text': '打字机 流式输出',
  'message-branch': '分支 切换回答',
  feedback: '点赞 点踩',
  'tasks/chat': '如何停止流式输出 停止流式响应 停止生成 取消请求 中断对话',
  'tasks/queue': '文件上传失败怎么重试 批量上传 附件失败',
  'tasks/research': '单次授权 资料研究 工具执行前确认',
  'tasks/references': '引用溯源 查阅原文',
  'tasks/versions': '导出回答 版本切换',
  'tasks/usage': '表格排序 批量操作 跨页全选',
};

type HeaderProps = {
  dark: boolean;
  onToggleTheme: () => void;
  active: string;
  store?: boolean;
  query: string | null;
  onSearch: (query: string | null) => void;
};

function Header({ dark, onToggleTheme, active, store, query, onSearch }: HeaderProps) {
  const [menu, setMenu] = useState(false);
  const stars = useGitHubStars(online && !!store);
  const links = [['components', siteText("组件", "Components")],['blocks',siteText("组合模块", "Blocks")],['tokens',siteText("设计规范", "Design")],['guide',siteText("文档", "Docs")],['templates',siteText("模板", "Templates")],['plans',siteText("版本与授权", "Licensing")]];
  const items = links.map(([id,title]) => <a key={id} className="squircle" href={'#'+id} aria-current={active === id ? 'page' : undefined} onClick={() => setMenu(false)}>{title}</a>);
  const shortcut = navigator.platform.includes('Mac') ? '⌘ K' : 'Ctrl K';
  const searchLabel = siteText("搜索组件、任务…", "Search components…");
  const themeLabel = dark ? siteText("切换至浅色", "Switch to light mode") : siteText("切换至深色", "Switch to dark mode");
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (!document.querySelector('dialog[open]') && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onSearch('');
      }
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [onSearch]);
  return (
    <header className={'topbar' + (store ? ' store-header' : '')}>
      <a href="#home" className="brand" aria-label={displayName + siteText(" 首页", " home")}>
        <BrandLogo />
        {displayName}
      </a>
      {!store && <span className="version squircle">v{version}</span>}
      <nav className="store-nav" aria-label={siteText("主导航", "Main navigation")}>{items}</nav>
      <button className="lookup squircle" aria-label={searchLabel + ' ' + shortcut} aria-haspopup="dialog" onClick={() => onSearch('')}>
        <Icon name="search" size={17} animated />
        <span>{searchLabel}</span>{' '}
        <kbd>{shortcut}</kbd>
      </button>
      <LanguagePicker />
      <button className="theme icon-btn squircle" aria-label={themeLabel} title={themeLabel} onClick={onToggleTheme}>
        <Icon key={themeLabel} name={dark ? 'sun' : 'moon'} size={19} />
      </button>
      {store ? <ProjectLinks compact stars={stars} /> : <ProjectLink name="github" variant="primary" />}
      {store && <button className="store-menu icon-btn squircle" aria-label={siteText("打开导航", "Open navigation")} onClick={() => setMenu(true)}><Icon name="list" /></button>}
      {store && <Drawer title={siteText("导航", "Navigation")} open={menu} onClose={() => setMenu(false)}>
        <nav className="phone-links">{items}</nav>
        <ProjectLinks stars={stars} />
      </Drawer>}
      <Search open={query !== null} initialTerm={query ?? ''} onClose={() => onSearch(null)} />
    </header>
  );
}


function Search({ open, initialTerm, onClose }: { open: boolean; initialTerm: string; onClose: () => void }) {
  const [term, setTerm] = useState('');
  const [selected, setSelected] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const normalize = (value: string) => value.toLowerCase().replace(/[\s?？-]/g, '');
  const query = normalize(term);
  // 名称与常用别名优先，避免长描述中的偶然匹配排在目标组件前。
  const rank = (item: { name: string; title: string; id: string }) => {
    if (!query) return 0;
    if ([item.name, item.title].some(text => normalize(text) === query)) return 0;
    if ([item.name, item.title, aliases[item.id] ?? ''].some(text => normalize(text).startsWith(query))) return 1;
    return 2;
  };
  const results = [...entries,
    ...groups.map(g => ({ id: 'components/' + g.id, name: siteText('分类', 'Category'), title: g.title, description: g.id })),
    ...tasks.map(t => ({ ...t, id: 'tasks/' + t.target.split('/')[1], name: siteText("任务", "Task") })),
    ...blockCatalog.map(b => ({ ...b, id: 'blocks/' + b.id })),
    ...destinations.map(([id,title,description]) => ({ id, title, description, name: id.startsWith('templates/') ? siteText("应用模板", "Templates") : 'LimiUI' })),
  ].filter(item => [item.name, item.title, item.description, item.id, aliases[item.id] ?? '']
    .some(text => normalize(text).includes(query)))
    .sort((a,b) => rank(a) - rank(b));
  useLayoutEffect(() => {
    if (!open) return;
    setTerm(initialTerm);
    setSelected(0);
    input.current?.focus();
  }, [open, initialTerm]);
  useEffect(() => {
    document.getElementById('result-' + selected)?.scrollIntoView({ block: 'nearest' });
  }, [selected, term]);
  return (
    <Dialog open={open} title={siteText("搜索组件", "Search components")} className="finder" onClose={onClose}>
      <SearchField placeholder={siteText("输入组件名、任务或关键词", "Search components, tasks or keywords")} ref={input} role="combobox"
        aria-autocomplete="list" aria-controls="results" aria-expanded="true"
        aria-activedescendant={results.length ? 'result-' + selected : undefined}
        value={term} onChange={e => { setTerm(e.target.value); setSelected(0); }}
        onKeyDown={e => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === 'Escape') {
            e.preventDefault();
            onClose();
            return;
          }
          if (!results.length) return;
          if (e.key === 'Enter') {
            e.preventDefault();
            location.hash = results[selected].id;
            onClose();
          }
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            setSelected((selected + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length);
          }
        }} />
      <div role="listbox" aria-label={siteText("搜索结果", "Search results")} id="results">
        {results.map((item, index) => (
          <a key={item.id} id={'result-' + index} role="option" tabIndex={-1} aria-selected={selected === index}
            className="squircle" onClick={onClose} href={'#' + item.id}>
            {item.name} {!isEnglish && <span>{item.title}</span>}<Icon name="arrow" size={16} />
          </a>
        ))}
      </div>
      {!results.length && <Empty role="status" scene="search" size="sm" title={siteText("没有匹配的组件", "No matching components")}>
        <Button size="sm" variant="secondary" onClick={() => { setTerm(''); setSelected(0); input.current?.focus(); }}>{siteText("清空搜索", "Clear search")}</Button>
      </Empty>}
    </Dialog>
  );
}

function NavItems({ items, active }: { items: readonly Entry[]; active: string }) {
  const track = useSlidingIndicator();
  return <div className="limi-nav-track" ref={track}>
    {items.map(item => (
      <a key={item.id} href={'#' + item.id} className="squircle" aria-current={active === item.id ? 'page' : undefined}>
        {item.name}{!isEnglish && <span>{item.title}</span>}
      </a>
    ))}
  </div>;
}

function Navigation({ active }: { active: string }) {
  const nav = useRef<HTMLElement>(null);
  const rail = useSlidingIndicator();
  const [hidden, setHidden] = useState<string[]>([]);
  useEffect(() => {
    const parent = groups.find(group => group.items.some(item => item.id === active));
    if (parent) setHidden(current => current.filter(id => id !== parent.id));
    const handle = requestAnimationFrame(() => {
      const current = nav.current?.querySelector('[aria-current="page"]');
      const panel = current?.closest('.limi-rail-body, .limi-layout-side, dialog[open]');
      if (panel && !parent) panel.scrollTop = 0;
      else if (panel) current?.scrollIntoView({ block: 'nearest' });
    });
    return () => cancelAnimationFrame(handle);
  }, [active]);
  return (
    <nav className="sidebar" ref={nav} aria-label={siteText("组件目录", "Component index")}>
      <div className="nav-pages limi-nav-track" ref={rail}>
        {sidebarLinks.map(page => <a key={page.id} className="squircle" aria-current={page.id === active ? 'page' : undefined}
          href={'#' + page.id}><Icon name={page.icon} size={17} animated />{page.title}</a>)}
      </div>
      {active === 'blocks' && <div className="nav-group block-navigation">
        {blockCatalog.map(b => <a key={b.id} className="squircle" href={'#blocks/' + b.id}>{b.title}<span>{b.name}</span></a>)}
      </div>}
      {groups.map(group => {
        const folded = hidden.includes(group.id);
        return (
          <div key={group.id} className="nav-group">
            <button type="button" aria-expanded={!folded} aria-controls={'nav-' + group.id}
              onClick={() => setHidden(folded ? hidden.filter(id => id !== group.id) : [...hidden, group.id])}>
              {group.title}<span>{group.items.length}</span><Icon name="down" size={15} />
            </button>
            <div className="nav-items" aria-hidden={folded} inert={folded} id={'nav-' + group.id}>
              <NavItems items={group.items} active={active} />
            </div>
          </div>
        );
      })}
    </nav>
  );
}

// 总览首屏并列展示不同场景，其余按左侧分组排序。
const highlights = ['button', 'switch', 'avatar', 'slider', 'composer-attachments', 'sender', 'badge', 'tabs', 'steps'];
const gallery = [
  ...highlights.map(id => entries.find(item => item.id === id)!),
  ...entries.filter(item => !highlights.includes(item.id)),
];

function Overview({ filter }: { filter?: string }) {
  const [list, setList] = useState(false);
  const [source, setSource] = useState<Entry | null>(null);
  const [open, setOpen] = useState(false);
  const category = groups.find(group => group.id === filter);
  const visible = category?.items ?? gallery;
  const categories = [{ id: '', title: siteText("全部", "All"), items: entries }, ...groups];
  const bar = useSlidingIndicator();
  useEffect(() => {
    const current = bar.current?.querySelector<HTMLElement>('[aria-current]');
    if (current && bar.current) bar.current.scrollLeft = current.offsetLeft - bar.current.clientWidth / 2 + current.offsetWidth / 2;
  }, [category, bar]);
  return (
    <>
      <div className="filterbar">
        <Select className="compact-categories" aria-label={siteText("按类别查看", "Browse by category")} value={category?.id ?? ''}
          onChange={event => { location.hash = event.target.value ? 'components/' + event.target.value : 'components'; }}>
          {categories.map(item => <option key={item.id} value={item.id}>
            {item.id ? item.title : siteText("全部组件", "All components")} · {item.items.length}
          </option>)}
        </Select>
        <div ref={bar} className="categories" role="group" aria-label={siteText("按类别查看", "Browse by category")}>
          {categories.map(item =>
            <a key={item.id} href={item.id ? '#components/' + item.id : '#components'}
              aria-current={(category?.id ?? '') === item.id ? 'page' : undefined}>
              {item.title}{!item.id && <span>{entries.length}</span>}
            </a>)}
        </div>
        <div className="views squircle" role="group" aria-label={siteText("视图", "View")}>
          {(['grid', 'list'] as const).map((name, i) => {
            const label = i === 0 ? siteText("网格视图", "Grid view") : siteText("列表视图", "List view");
            return <button key={name} title={label} aria-label={label} aria-pressed={list === Boolean(i)}
              className="squircle" onClick={() => setList(Boolean(i))}><Icon name={name} size={16} animated /></button>;
          })}
        </div>
      </div>
      <section className={list ? 'catalog-list squircle' : 'gallery'} data-group={category?.id} aria-label={siteText("组件示例", "Examples")}>
        {visible.map(item => (
          <article key={item.id} className="example squircle">
            <div className="example-head">
              <h2><a href={'#' + item.id}>{item.name}{!isEnglish && <span>{item.title}</span>}</a></h2>
              <button className="icon-btn squircle code-trigger" aria-label={siteText(`查看${item.title}代码`, `View code for ${item.title}`)} title={siteText("查看代码", "View code")}
                onClick={() => { setSource(item); setOpen(true); }}><Icon name="code" size={17} animated /></button>
            </div>
            {list ? <p>{item.description}</p> : (
              <div className="preview-canvas">
                <div className="sample"><item.Demo /></div>
              </div>
            )}
          </article>
        ))}
      </section>
      {source && <Dialog title={isEnglish ? source.name : source.name + ' ' + source.title} open={open} className="code-dialog"
        description={source.description} onClose={() => setOpen(false)}>
        <Source key={source.id} id={source.id} />
      </Dialog>}
    </>
  );
}

function Playground({ item }: { item: Example }) {
  const tools = useSlidingIndicator();
  const [showCode, setShowCode] = useState(false);
  const [reset, setReset] = useState(0);
  return (
    <div className="playground squircle">
      <div ref={tools} className="play-tools">
        <button aria-pressed={!showCode} onClick={() => setShowCode(false)}>{siteText("预览", "Preview")}</button>
        <button aria-pressed={showCode} onClick={() => setShowCode(true)}><Icon name="code" size={16} animated />{siteText("代码", "Code")}</button>
        {!showCode && <button aria-label={siteText("重置示例", "Reset example")} title={siteText("重置示例", "Reset example")} className="icon-btn squircle" onClick={() => setReset(reset + 1)}>
          <Icon name="reset" size={16} animated />
        </button>}
      </div>
      <div className="preview-canvas" hidden={showCode}>
        <div className="sample">
          <item.Demo key={reset} />
          {item.id === 'illustration' && <ArtFiles name="assistant" />}
        </div>
      </div>
      {showCode && <Source id={item.id} />}
    </div>
  );
}

function Detail({ item }: { item: Entry }) {
  const index = entries.indexOf(item);
  const group = groups.find(group => group.items.includes(item))!;
  return (
    <div className="detail">
      <div className="crumbs">
        <a href="#components">{siteText("组件总览", "Components")}</a><Icon name="right" size={14} />
        <a href={'#components/' + group.id}>{group.title}</a>
        {group === ai && <a className="chat-link" href="#blocks/chat">{siteText("体验完整对话", "Try chat")} <Icon name="arrow" size={15} /></a>}
      </div>
      <h1>{item.name} {!isEnglish && <span>{item.title}</span>}</h1>
      <p className="lead">{item.description}</p>
      <Playground item={item} />
      {(item.id === 'empty' || item.id === 'illustration') && <Illustrations detail={item.id} />}
      {item.id === 'composer-attachments' && <div className="document squircle attachment-guide">
        <h2>{siteText("接入自己的上传服务", "Connect your upload service")}</h2>
        <p>{siteText("将附件列表交给 Sender 的 attachments 属性，或直接使用 ComposerAttachments。用 useFileQueue 串行处理文件，把传输进度传给 report，移除时用 AbortSignal 取消对应请求。服务确认成功后再返回文件标识。", "Pass attachments to Sender or render ComposerAttachments directly. Use useFileQueue to upload files in sequence. Report progress with report and cancel removed files with AbortSignal. Return the file ID after the server confirms the upload.")}</p>
        <div className="market-actions">
          <a className="market-text" href="#blocks/composer">{siteText("智能输入面板", "AI composer")} <Icon name="arrow" size={15}/></a>
          <a className="market-text" href="#blocks/queue">{siteText("文件队列", "File queue")} <Icon name="arrow" size={15}/></a>
          <a className="market-text" href="#templates/research">{siteText("研究工作台", "Research desk")} <Icon name="arrow" size={15}/></a>
        </div>
      </div>}
      {['permission-picker', 'reasoning-picker', 'sender', 'voice-input', 'model-picker', 'composer-workspace'].includes(item.id) &&
        <a className="market-text" href="#blocks/composer">{siteText("在智能输入面板中试用", "Try it in the AI composer")} <Icon name="arrow" size={15}/></a>}
      <Lab id={item.id} />
      <h2>API</h2>
      <Table aria-label={item.name + siteText(" 参数", " props")} wrapperClassName="api">
        <thead><tr><th>{siteText("属性", "Property")}</th><th>{siteText("类型", "Type")}</th><th>{siteText("说明", "Description")}</th></tr></thead>
        <tbody>{item.props.map(([prop, type, note]) =>
          <tr key={prop}>
            <td><code>{prop}</code></td>
            <td><code>{type}</code></td>
            <td>{note}</td>
          </tr>)}</tbody>
      </Table>
      <div className="pager">
        {entries[index - 1] && <a href={'#' + entries[index - 1].id}>← {entries[index - 1].name}</a>}
        {entries[index + 1] && <a href={'#' + entries[index + 1].id}>{entries[index + 1].name} →</a>}
      </div>
    </div>
  );
}

function Tasks({ filter }: { filter?: string }) {
  const chosen = tasks.find(t => t.target.split('/')[1] === filter);
  return <div className="by-task">{(chosen ? [chosen] : tasks).map(task => <section key={task.target} className="squircle">
    <h2><a href={'#tasks/' + task.target.split('/')[1]}>{task.title}</a></h2>
    <p>{task.description}</p>
    <div className="related">{task.related.map(id => <a className="market-text" key={id} href={'#' + id}>
      {entries.find(d => d.id === id)?.name}<Icon name="arrow" size={13} /></a>)}</div>
    <a href={'#' + task.target} className="market-text task-link">{task.target.startsWith('templates/') ? siteText("体验工作台", "Open workspace") : siteText("运行示例与查看代码", "Run and view source")} <Icon name="arrow" size={16} /></a>
  </section>)}{chosen && <a className="market-text" href="#tasks">{siteText("← 全部任务", "← All tasks")}</a>}</div>;
}

function Blocks({ filter }: { filter?: string }) {
  const chosen = blockCatalog.find(b => b.id === filter);
  return <>
    {!chosen && <div className="block-index">
      {blockCatalog.map(b => <a className="squircle" key={b.id} href={'#blocks/' + b.id}>
        <strong>{b.title}</strong>
        <code>{b.name}</code>
        <Icon name="arrow" size={16} /></a>)}
    </div>}
    <div className="recipes">{(chosen ? [chosen] : blockCatalog).map(b =>
      <section key={b.id} className="block-detail">
        <h2 tabIndex={-1}><a href={'#blocks/' + b.id}>{b.title} <span>{b.name}</span></a></h2>
        <p>{b.description}</p>
        <Playground item={{ ...b, id: b.sourceId }} />
        <div className="related">
          {b.related.map(id => <a className="market-text" href={'#' + id} key={id}>{entries.find(e => e.id === id)?.name}<Icon name="arrow" size={14} /></a>)}
          {chosen && <a className="market-text" href="#blocks">{siteText("全部模块", "All blocks")} <Icon name="arrow" size={14} /></a>}
        </div>
      </section>
    )}</div>
  </>;
}

function readRoute() {
  return canonicalRoute(location.hash.slice(1)) || (online ? routeFor(routePath(location.pathname), entries) : 'home');
}

const systemTheme = matchMedia('(prefers-color-scheme: dark)');
function initialTheme(): ThemeMode {
  try {
    const mode = localStorage.getItem('limiui:theme');
    if (mode === 'light' || mode === 'dark') return mode;
  } catch { /* 本地文件可能禁用存储 */ }
  return 'system';
}

function App() {
  const [query, setQuery] = useState<string | null>(null);
  const [theme, setTheme] = useState(initialTheme);
  const [systemDark, setSystemDark] = useState(systemTheme.matches);
  const dark = theme === 'system' ? systemDark : theme === 'dark';
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }, [dark]);
  useEffect(() => {
    const sync = () => setSystemDark(systemTheme.matches);
    systemTheme.addEventListener('change', sync);
    return () => systemTheme.removeEventListener('change', sync);
  }, []);
  function chooseTheme(mode: ThemeMode) {
    setTheme(mode);
    try {
      if (mode === 'system') localStorage.removeItem('limiui:theme');
      else localStorage.setItem('limiui:theme', mode);
    } catch { /* 仅当前页 */ }
  }
  function toggleTheme() {
    chooseTheme(dark ? 'light' : 'dark');
  }
  const [visit, setVisit] = useState(() => ({ route: readRoute() }));
  const { route } = visit;
  const [key, filter] = route.split('/');
  const entry = entries.find(item => item.id === key);
  const page = pages.find(page => page.id === key) ?? pages[0];
  const active = entry?.id ?? page.id;
  const landing = ['home', 'templates', 'plans'].includes(key);
  const category = active === 'components' ? groups.find(g=>g.id===filter) : undefined;
  const aiOverview = category === ai;
  useLayoutEffect(() => {
    const path = routePath(location.pathname).replace(/^\/|\/$/g, '');
    if (online && (location.hash || canonicalRoute(path) !== path) && !route.startsWith('/')) {
      history.replaceState(null, '', siteHref(pathFor(route, entries)));
    } else if (!online && location.hash && location.hash.slice(1) !== route) {
      history.replaceState(null, '', '#' + route);
    }
    if (online && !location.hash) document.querySelector('meta[name=description]')?.setAttribute('content',
      entry?.description ?? blockCatalog.find(b => key === 'blocks' && b.id === filter)?.description ?? destinations.find(d => d[0] === route)?.[2] ?? page.description);
    // 在新页面挂载后统一定位。片段导航可能同时触发 popstate 和 hashchange。
    return positionPage(route);
  }, [visit, entry?.description, filter, key, page.description, route]);
  useLayoutEffect(() => {
    const restoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    // 手动滚动后再次选择同一地址，也要按这次访问重新定位。
    function navigate() { setQuery(null); setVisit({ route: readRoute() }); }
    window.addEventListener('popstate', navigate);
    window.addEventListener('hashchange', navigate);
    return () => {
      history.scrollRestoration = restoration;
      window.removeEventListener('popstate', navigate);
      window.removeEventListener('hashchange', navigate);
    };
  }, []);
  useEffect(() => {
    const block = key === 'blocks' && blockCatalog.find(b => b.id === filter);
    const task = key === 'tasks' && tasks.find(t => t.target.split('/')[1] === filter);
    const title = task ? task.title : block ? block.title : landing || key === 'tokens' ? destinations.find(d => d[0] === route)?.[1] ?? page.title :
      entry ? (isEnglish ? entry.title : entry.name + ' ' + entry.title) : category?.title ?? page.title;
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (online && canonical) canonical.href = new URL(pathFor(route, entries), canonical.href).href;
    document.title = route === 'home' ? displayName + ' — ' + destinations[0][2] : title + ' · ' + displayName;
  }, [entry, page, category, landing, route, key, filter]);

  if (key==='templates' && isSite(filter)) return <Sites key={filter} page={filter} dark={dark} toggleTheme={toggleTheme} />;
  if (key==='templates' && isWorkflow(filter)) return <Workflow key={filter} page={filter} dark={dark} toggleTheme={toggleTheme} />;
  if (key==='templates' && isPage(filter)) return <Dashboard key={filter} page={filter} dark={dark} toggleTheme={toggleTheme} />;
  if (route === 'templates/chat') return <ChatStarter home="#templates" dark={dark} onToggleTheme={toggleTheme} />;
  if (route === 'templates/research') return <InterviewDesk home="#templates" dark={dark} onToggleTheme={toggleTheme} />;
  if (online && key === 'playground') return <>
    <div className="site-mast"><Header query={query} onSearch={setQuery} dark={dark} onToggleTheme={toggleTheme} active="guide" store /></div>
    <PlaygroundPage dark={dark} />
  </>;
  if (landing) return <>
    <div className="site-mast"><Header query={query} onSearch={setQuery} dark={dark} onToggleTheme={toggleTheme} active={key} store /></div>
    <Market page={key} onSearch={setQuery} theme={theme} onThemeChange={chooseTheme} />
  </>;

  return (
    <SidebarLayout collapsible className="docs" header={<Header query={query} onSearch={setQuery} active={entry ? "components" : active} dark={dark} onToggleTheme={toggleTheme} />} label={siteText("组件导航", "Component navigation")} width="var(--rail)"
      sidebar={<Navigation active={sidebarLinks.some(link => link.id === route) ? route : active} />}>
      <main key={active}>
        {entry ? <Detail key={entry.id} item={entry} /> : (
          <>
            <div className="intro" id={page.id === 'tokens' ? 'tokens' : undefined}>
              {page.id === 'components' && <Layers />}
              {page.id === 'illustrations' && <DownloadArt />}
              <h1>{category?.title ?? page.title}</h1>
              <p className="lead">{category?.id === 'scenes' ? siteText("移动指针调整视角与波形，切换参数查看不同构图。点击组件名称可放大预览。", "Move the pointer to change the angle or wave. Adjust the settings or open a component for a closer look.") : category?.id === 'charts' ? category.items.length + siteText(" 个图表组件，覆盖趋势、占比、排行、分布与转化。点击图例切换系列，按方向键逐点读数。", " charts for trends, distribution, ranking and conversion. Use the legend to toggle series.") : aiOverview ? siteText(`${ai.items.length} 个组件，覆盖提问、思考、工具调用和回答反馈。`, `${ai.items.length} components for prompts, reasoning, tools and feedback.`) : page.description}</p>
              {category?.id === 'charts' && <a className="chat-link" href="#templates/usage">{siteText("体验数据看板", "Try a dashboard")} <Icon name="arrow" size={15} /></a>}
              {aiOverview && <a className="chat-link" href="#blocks/chat">{siteText("体验完整对话", "Try chat")} <Icon name="arrow" size={15} /></a>}
              {page.id === 'tokens' && <TokenIndex online={online} route={route} onNavigate={id => setVisit({ route: id })} />}
            </div>
            {page.id === 'components' && <Overview filter={filter} />}
            {page.id === 'tokens' && <Tokens />}
            {page.id === 'tasks' && <Tasks filter={filter} />}
            {page.id === 'blocks' && <Blocks filter={filter} />}
            {page.id === 'changelog' && <Changes />}
            {page.id === 'guide' && <Guide />}
            {page.id === 'illustrations' && <Illustrations category={filter} />}
            {page.id === 'icons' && <IconGuide />}
            {page.id === 'motion' && <Motion />}
          </>
        )}
        <footer className="docs-foot"><span>{displayName} · v{version}</span><a href="#guide">{siteText("快速接入", "Quick start")} <Icon name="arrow" size={14} /></a></footer>
      </main>
    </SidebarLayout>
  );
}

document.documentElement.lang = siteLocale;
createRoot(document.getElementById('root')!).render(<LimiProvider locale={siteLocale}><App /></LimiProvider>);
