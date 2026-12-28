import { avatarPhoto } from './avatar-photo';
import { siteText } from './language';
import { useEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import {
  Avatar, Bubble, Button, Drawer, Feedback, Illustration, MessageActions, MessageList, SearchField,
  SegmentedControl, SidebarLayout, Thinking, ThoughtChain, ToolApproval, buttonClassName,
  type PermissionMode, type ReasoningEffort,
} from '@/components/ui';
import { AIComposer, useFileQueue } from '@/components/ui/blocks';
import { Assistant, Scene, Signal, ceramic, type SceneProps } from '../src/components/ui/illustrations/parts';
import { BrandLogo } from './apps/mark';
import { useFloatingArt } from './art';
import { Code, Icon } from './shared';
import { HomeLab, sceneSource } from './home-lab';
import Network from './playground/network';
import ResearchAssistant from './playground/assistant';
import Traffic from './playground/analytics';
import TaskList from './playground/tasks';
import { initial, example, latest, screens, projects, type Turn, type Thread, type Result } from './studio-data';

declare const UI_SOURCES: Record<string, string>;

const models = [{ id: 'pro', name: 'Limi Pro' }, { id: 'flash', name: 'Flash' }];
const efforts: Record<ReasoningEffort, number> = { low: 1, medium: 1.5, high: 2.2, xhigh: 3.2 };
const devices = [{ id: 'local', name: siteText("此计算机", "This device") }, { id: 'cloud', name: siteText("云端沙盒", "Cloud sandbox") }];
const demos = { network: Network, analytics: Traffic, tasks: TaskList, assistant: ResearchAssistant };
const choices = Object.values(screens).map(s => s.title);
const views = [
  { value: 'preview', label: <><Icon name="eye" size={15} />{siteText("预览", "Preview")}</> },
  { value: 'code', label: <><Icon name="code" size={15} />{siteText("代码", "Code")}</> },
] as const;

function PeekerDrawing({ id }: SceneProps) {
  return <>
    <g className="peeker-head">
      <Assistant id={id} angle={10} facing="left" motion="tilt" eyes="smile" y={89}/>
      <Signal d="M153 40l4-11m7 20 11-7"/>
    </g>
    {[75, 149].map(x => <rect key={x} x={x-12} y={115} width={24} height={17} rx={8.5}
      fill={ceramic(id)} stroke="#c3c4ca" strokeWidth={1.2}/>)}
  </>;
}

export function Peeker({ className, loopRef }: { className: string; loopRef?: Ref<SVGSVGElement> }) {
  return <svg ref={loopRef} className={'limi-illustration ' + className} data-animated={loopRef ? 'loop' : 'true'} aria-hidden="true"
    viewBox="0 0 224 160" fill="none" strokeLinecap="round">
    <Scene name="studio" drawing={PeekerDrawing}/>
  </svg>;
}

function PaneIcon({ right = false }: { right?: boolean }) {
  return <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
    <rect x="2" y="3" width="16" height="14" rx="3" />
    <path d={right ? 'M13 3v14' : 'M7 3v14'}/>
  </svg>;
}

function Action({ label, run, children }: {
  label: string; run: () => void; children: ReactNode;
}) {
  return <button type="button" className="studio-action squircle" aria-label={label} title={label}
    onClick={run}>{children}</button>;
}

function ProjectList({ threads, current, select, create }: {
  threads: Thread[]; current: Thread; select: (id: number) => void; create: () => void;
}) {
  const [search, setSearch] = useState('');
  const [folded, fold] = useState<string[]>([]);
  const query = search.trim().toLowerCase();
  const matches = threads.filter(thread => (thread.name + ' ' + thread.turns.map(t => t.text).join(' ')).toLowerCase().includes(query));
  return <div className="studio-projects">
    <button type="button" className="studio-new squircle" onClick={() => {
      setSearch(''); fold([]); create();
    }}><Icon name="edit" size={16} animated />{siteText("新建对话", "New chat")}</button>
    <SearchField aria-label={siteText("搜索对话", "Search chats")} placeholder={siteText("搜索对话", "Search chats")} value={search} onChange={e => setSearch(e.target.value)}/>
    <div className="studio-history">
      <span>{query ? siteText("搜索结果", "Search results") : siteText("项目", "Projects")}</span>
      {!matches.length && <p role="status">{siteText("没有匹配的对话", "No chats found")}</p>}
      {projects.map(({ id, name }) => {
        const rows = matches.filter(t => t.project === id);
        const expanded = !folded.includes(id);
        if (!rows.length) return null;
        return <div className="studio-group" key={id}>
          <button type="button" className="squircle" aria-expanded={expanded}
            onClick={() => fold(expanded ? [...folded, id] : folded.filter(f => f !== id))}>
            <Icon name="folder" size={16} animated />{name}<Icon name="down" size={13}/>
          </button>
          <div className="studio-fold" aria-hidden={!expanded}>
            <div>{rows.map(row => <button key={row.id} type="button" className="squircle"
              tabIndex={expanded ? 0 : -1} aria-current={current.id === row.id || undefined}
              onClick={() => select(row.id)}>
              <span>{row.name}</span><small>{row.time}</small>
            </button>)}</div>
          </div>
        </div>;
      })}
    </div>
    <div className="studio-user">
      <Avatar name={siteText("刘可", "Liu Ke")} size={30} src={avatarPhoto}/>
      {siteText("刘可", "Liu Ke")}<small>{siteText("本地演示", "Local demo")}</small>
    </div>
  </div>;
}

function Output({ result, close, expanded, expand, code, showCode }: {
  result: Result; close: () => void; expanded: boolean; expand: () => void;
  code: boolean; showCode: (enabled: boolean) => void;
}) {
  const Demo = demos[result.screen];
  const getSource = () => sceneSource(UI_SOURCES['playground/' + result.screen], result.hidden);
  const name = screens[result.screen].file;
  function download() {
    const a = document.createElement('a');
    a.download = name;
    a.href = URL.createObjectURL(new Blob([getSource()], { type: 'text/plain;charset=utf-8' }));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  return <div className="studio-result">
    <div className="studio-tools">
      <SegmentedControl label={siteText("查看生成结果", "View result")} value={code ? 'code' : 'preview'} options={views}
        onChange={value => showCode(value === 'code')}/>
      <Action label={siteText("下载 TSX 文件", "Download TSX")} run={download}><Icon name="download" size={16} animated /></Action>
      <span className="studio-expand">
        <Action label={expanded ? siteText("还原预览", "Restore preview") : siteText("放大预览", "Expand preview")} run={expand}>
          <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.4"
            strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden>
            <path d={expanded ? 'M2 6h4V2m8 8h-4v4M6 6 1.5 1.5m8.5 8.5 4.5 4.5' : 'M2 6V2h4m8 8v4h-4M2 2l4.5 4.5M14 14 9.5 9.5'}/>
          </svg>
        </Action>
      </span>
      <Action label={siteText("关闭预览", "Close preview")} run={close}><Icon name="close" size={16} animated /></Action>
    </div>
    <div className="studio-render" hidden={code}><Demo hidden={result.hidden}/></div>
    {code && <Code text={getSource()} language={name}/>}
  </div>;
}

function ProgressLog({ turn }: { turn: Turn }) {
  const [step, setStep] = useState(0);
  const running = turn.status === 'running';
  const result = turn.result;
  const screen = result && screens[result.screen];
  const steps = result?.hidden.includes('DotGlobe')
    ? [siteText("整理节点位置", "Map node locations"), siteText("读取节点延迟", "Read latency"), siteText("生成列表预览", "Build list preview")] : screen?.tools;
  const count = steps?.length ?? 0;
  useEffect(() => {
    if (!running || !count) return;
    const timers = Array.from({ length: count - 1 }, (_, i) =>
      setTimeout(() => setStep(i + 1), turn.duration * 1000 * (i + 1) / count));
    return () => timers.forEach(clearTimeout);
  }, [running, count, turn.duration]);
  if (!steps) return running ? <Thinking label={siteText("正在匹配示例", "Finding an example")}/> : null;
  return <Thinking status={running ? 'running' : 'success'} defaultOpen={running}
    label={running ? siteText("正在生成预览", "Building preview") : siteText("已完成 ", "Completed ") + count + siteText(" 项操作", " steps")} duration={running ? undefined : turn.duration}>
    <ThoughtChain label={siteText("操作记录", "Activity")} items={steps.map((title, i) => ({
      id: title, title, status: !running || i < step ? 'success' : i === step ? 'running' : 'pending',
    }))}/>
  </Thinking>;
}

function Reply({ turn, busy, open, retry, change }: {
  turn: Turn; busy: boolean; open: () => void; retry: () => void; change: (status: Turn['status']) => void;
}) {
  const screen = turn.result && screens[turn.result.screen];
  const done = turn.status === 'done';
  return <div className="studio-reply">
    <Bubble speaker="user" appear={turn.id > initial.length}>{turn.text}
      {turn.files.map((file, i) => <small key={i}><Icon name="attach" size={14}/>{file}</small>)}
    </Bubble>
    {turn.status === 'confirm' ? <ToolApproval title={siteText("允许修改这份示例吗？", "Allow changes to this example?")}
      description={siteText("当前为只读模式。仅更新本次预览，不会写入你的文件。", "Read-only mode. Changes affect this preview only. Your files stay untouched.")}
      onApprove={() => change('running')} onReject={() => change('declined')}/>
      : turn.status === 'running' ? <ProgressLog turn={turn}/>
      : !done ? <div role="status">{turn.status === 'declined' ? siteText("已拒绝修改", "Changes declined") : siteText("已停止生成", "Generation stopped")}{siteText("，保留原来的预览。", ". Your preview is unchanged.")}</div>
      : <>
        <ProgressLog turn={turn}/>
        <p>{turn.response}</p>
        {screen && <button type="button" className="studio-file squircle" onClick={open}>
          <Icon name="file-code" size={32}/>
          <span>{screen.file}<small>React · TypeScript</small></span>
          <Icon name="eye" size={16} animated />{siteText("预览", "Preview")}
        </button>}
      </>}
    {turn.status !== 'running' && turn.status !== 'confirm' &&
      <MessageActions text={done ? turn.response : turn.text} onRetry={!busy ? retry : undefined}>
        {done && <Feedback/>}
      </MessageActions>}
  </div>;
}

// 附件仅展示文件名，不读文件内容或请求远端服务。
async function localFile(file: File) { return file.name; }

function Workspace() {
  const [threads, setThreads] = useState(initial);
  const [selected, choose] = useState(initial[0].id);
  const current = threads.find(t => t.id === selected)!;
  const last = current.turns.at(-1);
  const running = last?.status === 'running';
  const busy = running || last?.status === 'confirm';
  const [version, showVersion] = useState<number>();
  const [codeVersion, showCode] = useState<number>();
  const output = current.turns.find(t => t.id === version) ?? latest(current);
  const [mode, setMode] = useState<'chat' | 'split' | 'full'>('split');
  const [collapsed, collapse] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [fullscreen, setFullscreen] = useState<boolean>();
  const [device, setDevice] = useState('local');
  const [model, setModel] = useState('pro');
  const [permission, setPermission] = useState<PermissionMode>('workspace');
  const [effort, setEffort] = useState<ReasoningEffort>('high');
  const next = useRef(initial.length);
  const frame = useRef<HTMLDivElement>(null);
  const queue = useFileQueue(localFile);
  const visible = mode !== 'chat' && !!output?.result;
  const full = visible && (mode === 'full' || mobile);

  useEffect(() => {
    const tablet = matchMedia('(max-width: 1120px)');
    const phone = matchMedia('(max-width: 800px)');
    function resize() {
      setNarrow(tablet.matches);
      setMobile(phone.matches);
      if (!tablet.matches) setDrawer(false);
      if (phone.matches) setMode('chat');
    }
    function syncScreen() {
      if (document.fullscreenEnabled) setFullscreen(document.fullscreenElement === frame.current);
    }
    syncScreen();
    resize();
    document.addEventListener('fullscreenchange', syncScreen);
    tablet.addEventListener('change', resize);
    phone.addEventListener('change', resize);
    return () => {
      document.removeEventListener('fullscreenchange', syncScreen);
      tablet.removeEventListener('change', resize);
      phone.removeEventListener('change', resize);
    };
  }, []);

  async function toggleScreen() {
    try {
      if (document.fullscreenElement === frame.current) await document.exitFullscreen();
      else await frame.current?.requestFullscreen();
    } catch {
      // 部分嵌入式浏览器禁用全屏。保留原有工作台及结果面板的放大功能。
      setFullscreen(undefined);
    }
  }

  function update(id: number, fn: (old: Thread) => Thread) {
    setThreads(rows => rows.map(row => row.id === id ? fn(row) : row));
  }

  function change(id: number, status: Turn['status']) {
    update(current.id, old => ({ ...old, turns: old.turns.map(t => t.id === id ? { ...t, status } : t) }));
  }

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      change(last.id, 'done');
      showVersion(undefined);
      if (last.result && !matchMedia('(max-width: 800px)').matches) setMode('split');
    }, last.duration * 1000);
    return () => clearTimeout(timer);
  }, [last?.id, running]);

  function select(id: number) {
    if (id !== current.id) {
      if (busy) change(last!.id, 'stopped');
      queue.items.forEach(item => queue.remove(item.id));
      const target = threads.find(t => t.id === id);
      if (target && target.project !== current.project) setPermission('read-only');
      choose(id);
      showVersion(undefined);
      setMode(mobile ? 'chat' : 'split');
    }
    setDrawer(false);
  }
  function create() {
    const id = ++next.current;
    setThreads(rows => [{ id, project: current.project, name: siteText("新对话", "New chat"), turns: [], draft: '', time: siteText("刚刚", "Now") }, ...rows]);
    select(id);
    requestAnimationFrame(() => frame.current?.querySelector('textarea')?.focus({ preventScroll: true }));
  }
  function send(value: string, retry = false) {
    if (busy || !value.trim()) return;
    const text = value.trim();
    const response = example(text, output?.result);
    const turn: Turn = {
      id: ++next.current, text, ...response, files: retry ? [] : queue.items.map(item => item.name),
      duration: model === 'flash' ? 1 : efforts[effort],
      status: permission === 'read-only' && response.result ? 'confirm' : 'running',
    };
    update(current.id, row => ({ ...row, draft: retry ? row.draft : '', time: siteText("刚刚", "Now"),
      name: row.turns.length ? row.name : text.slice(0, 24), turns: [...row.turns, turn] }));
    if (!retry) queue.items.forEach(item => queue.remove(item.id));
  }
  function view(id?: number) {
    showVersion(id);
    showCode(undefined);
    setMode('split');
    if (!visible) requestAnimationFrame(() => frame.current?.querySelector<HTMLButtonElement>('[aria-label="' + siteText('关闭预览', 'Close preview') + '"]')?.focus({ preventScroll: true }));
  }
  function close() {
    setMode('chat');
    requestAnimationFrame(() => frame.current?.querySelector<HTMLButtonElement>('.studio-view')?.focus({ preventScroll: true }));
  }
  const active = output?.result;
  const suggestions = !active || (last?.status === 'done' && !last.result) ? choices : [
    (active.hidden.includes(screens[active.screen].hide) ? siteText("显示", "Show ") : siteText("隐藏", "Hide ")) + screens[active.screen].feature,
    active.screen === 'network' ? siteText("查看访问趋势", "View traffic trends") : siteText("生成全球节点看板", "Build a node dashboard"),
  ];
  const menu = <ProjectList threads={threads} current={current} select={select} create={create}/>;
  const openPreview = output?.result && !visible && <button type="button" className="studio-action studio-view squircle"
    aria-label={siteText("打开结果面板", "Open results")} title={siteText("打开结果面板", "Open results")} onClick={() => view(output.id)}><PaneIcon right/>{mobile && siteText("预览", "Preview")}</button>;
  return <div className="studio-shell squircle" ref={frame} data-full={full} data-left={!narrow}
    data-collapsed={!narrow && collapsed} data-preview-folded={!!active && !mobile && !visible}
    data-output={visible} onKeyDown={e => {
      if (full && e.key === 'Escape' && !e.defaultPrevented) mobile ? close() : setMode('split');
    }}>
    {!narrow && <SidebarLayout.Rail className="studio-side" label={siteText("项目列表", "Projects")} toggleLabel={siteText("项目", "Projects")}
      heading={<span className="studio-brand"><BrandLogo />Limi Studio</span>}
      collapsed={collapsed} onCollapsedChange={collapse}>{menu}</SidebarLayout.Rail>}
    {narrow && <Drawer open={drawer} side="left" className="studio-drawer" title="Limi Studio" onClose={() => setDrawer(false)}>{menu}</Drawer>}
    <div className="studio-main" hidden={full}>
      <div className="studio-bar">
        {narrow && <button type="button" className="studio-action squircle" aria-label={siteText("展开项目", "Expand project")}
          aria-haspopup="dialog" aria-expanded={drawer} onClick={() => setDrawer(true)}><PaneIcon/></button>}
        <strong>{current.name}</strong>
        {fullscreen !== undefined && !mobile && <Action label={fullscreen ? siteText("退出全屏", "Exit full screen") : siteText("全屏体验", "Full screen")} run={toggleScreen}>
          <svg width="16" height="16" viewBox="0 0 18 18" stroke="currentColor" strokeWidth="1.5" fill="none"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d={fullscreen ? 'M6 2v4H2m14 0h-4V2M2 12h4v4m6 0v-4h4' : 'M2 6V2h4m6 0h4v4M2 12v4h4m6 0h4v-4'}/>
          </svg>
        </Action>}
        {mobile && openPreview}
      </div>
      {current.turns.length ? <MessageList className="studio-log" busy={busy} maxHeight="100%"
        contentMaxWidth={680} followKey={last?.id} label={current.name + siteText("对话记录", "Chat history")}>
        {current.turns.map(turn => <Reply key={turn.id} turn={turn} busy={busy} open={() => view(turn.id)}
          retry={() => send(turn.text, true)} change={status => change(turn.id, status)}/>)}
      </MessageList> : <div className="studio-welcome">
        <Illustration size={118} /><strong>{siteText("今天想搭个什么？", "What do you want to build?")}</strong><p>{siteText("选一个示例任务，或在下方输入需求。", "Choose a task or describe what you need.")}</p>
      </div>}
      <div className="studio-input">
        {!busy && <div className="studio-ideas">{suggestions.map(item => <button key={item} type="button"
          className="squircle" onClick={() => send(item, true)}>{item}</button>)}</div>}
        <AIComposer key={current.id} label={siteText("输入开发任务", "Development task")} placeholder={siteText("描述任务，或继续修改…", "Describe a task or request a change…")} value={current.draft}
          onChange={draft => update(current.id, row => ({ ...row, draft }))}
          workspace={{
            device: { items: devices, value: device, onChange: id => { setDevice(id); setPermission('read-only'); } },
            project: { items: projects, value: current.project, onChange: id => {
              if (current.project !== id) select(threads.find(t => t.project === id)!.id);
            } },
          }}
          models={models} model={model} onModelChange={setModel} reasoning={{ value: effort, onChange: setEffort }}
          permission={{ value: permission, onChange: setPermission, allowFullAccess: true }}
          context={{ limit: 8192, used: 384 + current.draft.length + current.turns.reduce((sum, t) => sum + t.text.length + t.response.length, 0) }}
          queue={{ items: queue.items, onRemove: queue.remove, onRetry: queue.retry }} onFiles={queue.add}
          voice loading={running} disabled={busy && !running} maxLength={2000} onSubmit={send}
          onCancel={() => change(last!.id, 'stopped')}/>
      </div>
    </div>
    {output?.result && <aside aria-label={siteText("结果面板", "Results")} className="studio-aside" hidden={mobile && !visible}>
      {!mobile && openPreview}
      <div hidden={!visible}>
        <Output key={output.id} result={output.result} close={close} expanded={full}
          code={codeVersion === output.id} showCode={enabled => showCode(enabled ? output.id : undefined)}
          expand={() => setMode(full ? 'split' : 'full')}/>
      </div>
    </aside>}
  </div>;
}

export function HomeStudio() {
  const friend = useFloatingArt();
  const [lab, openLab] = useState(false);
  return <section className="store-section home-studio" aria-label={siteText("AI 工作台", "AI workspace")}>
    <div className="studio-intro">
      <h2>{siteText("搭建你的 AI 工作台", "Build your AI workspace")}</h2>
      <p>{siteText("用 LimiUI 把项目管理、智能对话和实时预览放进同一个界面。", "Manage projects, chat with an assistant and preview changes in one place.")}</p>
      <div className="market-actions">
        <a href="#templates" className={buttonClassName({ size: 'lg' })}>{siteText("探索模板", "Explore templates")}<Icon name="grid" size={15} animated/></a>
        <Button variant="secondary" size="lg" aria-expanded={lab} onClick={() => openLab(!lab)}>
          <Icon name={lab ? 'dashboard' : 'sliders'} size={16} animated />{lab ? siteText("返回工作台", "Return to workspace") : siteText("组件实验室", "Component lab")}
        </Button>
      </div>
    </div>
    <div className="studio-frame squircle" hidden={lab}>
      <Peeker className="studio-friend" loopRef={friend}/>
      <Workspace/>
    </div>
    <div hidden={!lab}><HomeLab/></div>
  </section>;
}
