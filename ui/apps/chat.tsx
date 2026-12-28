'use client';
import { otherSampleText, siteText } from '../language';
import { useEffect, useRef, useState } from 'react';
import {
  Bubble, Button, Dialog, Feedback, Illustration, Markdown, MessageActions, MessageBranch, MessageList,
  ModelPicker, SearchField, SegmentedControl, Sender, Textarea, Thinking, Welcome,
} from '@/components/ui';
import { Icon, type IconName } from '@/components/ui/icons';
import { Tool, useCompact, Workspace, type EntryMeta, type TemplateProps } from './workspace';
import { exportText, makeId, persist, serviceLabel, stored, stream, useService } from './stream';
import { answer } from './engine';

type Reply = {
  id: string; text: string; status: 'running' | 'done' | 'stopped' | 'error';
  draft?: string; vote?: 'up' | 'down' | null;
};
type Turn = { question: string; id: string; versions: Reply[]; index: number };
type Thread = EntryMeta & { id: string; turns: Turn[]; draft: string; document?: string };
type ChatData = { threads: Thread[]; selected: string };

const samplePrompts = (localize: typeof siteText): { title: string; icon: IconName; text: string }[] => [
  { title: localize("活动策划", "Plan an event"), icon: 'calendar', text: localize("为山野咖啡策划一场春日上新活动，给我主题、门店玩法和一周排期。", "Plan a spring launch for Hillside Coffee. Include a theme, activities and a weekly schedule.") },
  { title: localize("写一封邀请函", "Write an invitation"), icon: 'edit', text: localize("帮我写一封春季新品试饮会邀请函，语气轻松一点。", "Write a friendly invitation to a spring coffee tasting.") },
  { title: localize("整理行动清单", "Make a checklist"), icon: 'list', text: localize("整理成行动清单：周一确认物料，周三布置门店，周五发布活动预告。", "Make a checklist: confirm supplies Monday, set up the store Wednesday, announce the event Friday.") },
  { title: localize("周报摘要", "Weekly summary"), icon: 'file', text: localize("总结这份周报：完成首页改版。邀请 8 位用户试用。下周根据反馈调整搜索入口。", "Summarize this update: we redesigned the home page. We invited 8 testers. Next week we’ll refine search based on feedback.") },
  { title: localize("开发接入", "Get started"), icon: 'code', text: localize("如何安装 LimiUI 组件？", "How do I install LimiUI?") },
  { title: localize("给我点灵感", "Inspire me"), icon: 'bot', text: localize("讲个设计师笑话。", "Tell me a design joke.") },
];
const prompts = samplePrompts(siteText);
const modes = [{ id: 'detail', name: siteText("详细回答", "Detailed"), description: siteText("展开说明与行动建议", "Explore ideas and next steps") },
  { id: 'brief', name: siteText("简明回答", "Concise"), description: siteText("先说最重要的结论", "Lead with the key takeaway") }];

function title(t: Thread) { return t.title || t.turns[0]?.question.slice(0, 32) || siteText("新对话", "New chat"); }
function selectedText(v: Reply) { return v.draft ?? v.text; }
function examples(localize = siteText): ChatData {
  const names = [localize("春日咖啡上新企划", "Spring coffee launch"), localize("新品试饮会邀请函", "Tasting invitation"), localize("门店活动执行清单", "Store checklist"), localize("本周产品进展摘要", "Product update"), localize("React 组件接入指南", "React setup guide"), localize("设计师的冷笑话", "Design jokes")];
  const threads = samplePrompts(localize).map(({ text: question }, i) => {
    const id = 'example-chat-' + i;
    const text = answer({ question, docs: [], revision: 0, style: 'detail', mode: 'chat' }, localize);
    return { id, title: names[i], starred: i === 0, sample: true, draft: '', document: i === 0 ? id : undefined,
      turns: [{ id, question, index: 0, versions: [{ id, text, status: 'done' as const }] }] };
  });
  return { threads, selected: threads[0].id };
}
function initial(): ChatData {
  const data = stored<ChatData | null>('starter.v2', null, d => !!d && Array.isArray(d.threads) && d.threads.length > 0 &&
    d.threads.some((t: Thread) => t.id === d.selected) && d.threads.every((t: Thread) =>
      typeof t.draft === 'string' && Array.isArray(t.turns) && t.turns.every((p: Turn) =>
        typeof p.question === 'string' && Array.isArray(p.versions) && p.versions[p.index] &&
        p.versions.every((v: Reply) => typeof v.text === 'string'))));
  if (data) {
    for (const t of data.threads) for (const p of t.turns) for (const v of p.versions) {
      if (v.status === 'running') v.status = 'stopped';
    }
    // Only the original turn belongs to the template. Preserve new turns, edits and votes.
    const previous = examples(otherSampleText).threads;
    const current = examples().threads;
    for (const thread of data.threads) {
      if (!thread.sample) continue;
      const i = previous.findIndex(sample => sample.id === thread.id);
      if (i < 0) continue;
      if (thread.title === previous[i].title) thread.title = current[i].title;
      const turn = thread.turns[0];
      if (turn?.id !== thread.id || turn.question !== previous[i].turns[0].question) continue;
      const reply = turn.versions[0];
      if (reply?.id !== thread.id || reply.text !== previous[i].turns[0].versions[0].text) continue;
      turn.question = current[i].turns[0].question;
      reply.text = current[i].turns[0].versions[0].text;
    }
    return data;
  }
  const previous = stored<(Reply & { question: string })[]>('starter.v1', [],
    rows => Array.isArray(rows) && rows.every(r => typeof r?.question === 'string' && typeof r.text === 'string'));
  const demo = examples();
  if (previous.length) {
    const id = makeId();
    demo.threads.unshift({ id, draft: '', turns: previous.map(({ question, ...v }) => ({
      id: v.id, question, index: 0, versions: [{ ...v, status: v.status === 'running' ? 'stopped' : v.status }],
    })) });
    demo.selected = id;
  }
  return demo;
}

// 文稿封面直接由矢量轮廓绘制，在缩略图和阅读面板共用。
function Landscape() {
  return <div className="lx-art squircle" aria-hidden>
    <svg viewBox="0 0 560 174" preserveAspectRatio="xMidYMid slice">
      <rect width="560" height="174" fill="#e8e7de" />
      <circle cx="401" cy="68" r="41" fill="#fffef6" />
      <path fill="#c6c8bb" d="M0 125 72 105 118 116 196 95 240 101 273 82 290 86 327 60 349 75 390 88 426 82 476 44 500 53 527 39 560 50V174H0Z" />
      <path fill="#929888" d="M0 136Q72 110 143 121T292 102L332 94 374 105 459 71 482 78 560 50V174H0Z" />
      <path fill="#555f51" d="M0 106Q68 105 139 128T304 126L360 110Q383 108 430 124L490 93 560 74V174H0Z" />
      <path fill="#26352c" d="M0 122Q91 137 148 153T328 143Q406 119 477 112L560 80V174H0Z" />
      {Array.from({ length: 63 }, (_, i) => {
        const x = 304 + i * 4.4;
        const y = 153 - (i * 0.75) - Math.max(0, i - 40) * 1.15;
        const scale = (.22 + ((i * 17) % 13) / 25) * (.4 + i / 53);
        return <path key={i} transform={'translate(' + x + ' ' + y + ') scale(' + scale + ')'} fill="#26352c"
          d="M0-50-6-31-3-32-8-21-4-22-10-11-6-12-11 0H10L6-12 10-11 4-22 8-21 3-32 6-31Z" />;
      })}
      <g fill="none" stroke="#394436" strokeWidth="1.4"><path d="M288 42q6-1 9 4 3-6 10-6M267 33q5-1 7 3 2-4 8-5" /></g>
      <g fill="#283128"><text x="32" y="56" fontSize="26" letterSpacing="4" fontWeight="600">{siteText("春日山野", "Spring at Hillside")}</text>
        <text x="34" y="81" fontSize="10" letterSpacing="2.5">SPRING  /  COFFEE</text></g>
    </svg>
  </div>;
}

export function ChatStarter({ showcase = false, ...host }: TemplateProps) {
  const service = useService(showcase);
  const compact = useCompact(showcase);
  const [{ threads, selected }, setData] = useState(showcase ? examples : initial);
  const thread = threads.find(t => t.id === selected)!;
  const busy = thread.turns.some(p => p.versions[p.index].status === 'running');
  const [saved, setSaved] = useState(true);
  const [style, setStyle] = useState('detail');
  const [library, browse] = useState<'prompts' | 'docs' | ''>('');
  const [query, search] = useState('');
  const [editing, edit] = useState(false);
  const [open, show] = useState(() => !compact && !!thread.document);
  const run = useRef<AbortController | null>(null);
  const doc = thread.turns.find(p => p.id === thread.document);
  const version = doc?.versions[doc.index];
  const records = threads.map(t => ({ ...t, title: title(t), search: t.turns.map(p => p.question + '\n' + selectedText(p.versions[p.index])).join('\n') }));
  const documents = threads.flatMap(t => t.turns.filter(p => p.versions[p.index].text).map(p => ({ t, p })));

  useEffect(() => () => run.current?.abort(), []);
  useEffect(() => {
    if (showcase) return;
    const save = () => setSaved(persist('starter.v2', { threads, selected }));
    const timer = setTimeout(save, busy ? 200 : 0);
    window.addEventListener('pagehide', save);
    return () => { clearTimeout(timer); window.removeEventListener('pagehide', save); };
  }, [threads, selected, busy, showcase]);
  useEffect(() => { if (compact) show(false); }, [compact]);

  function change(update: (t: Thread) => Thread) {
    setData(data => ({ ...data, threads: data.threads.map(t => t.id === selected ? update(t) : t) }));
  }
  function patch(id: string, update: (v: Reply) => Reply) {
    change(t => ({ ...t, turns: t.turns.map(p => ({ ...p, versions: p.versions.map(v => v.id === id ? update(v) : v) })) }));
  }
  function stop() {
    if (!run.current) return;
    run.current.abort(); run.current = null;
    change(t => ({ ...t, turns: t.turns.map(p => ({ ...p, versions: p.versions.map(v =>
      v.status === 'running' ? { ...v, status: 'stopped' as const } : v) })) }));
  }
  function go(target?: Thread, remove = false, document?: string) {
    if (target?.id !== selected) stop();
    const fresh: Thread = target ?? { id: makeId(), turns: [], draft: '' };
    setData(data => {
      const all = remove ? data.threads.filter(t => t.id !== selected) : data.threads;
      const next = target ? all.map(t => t.id === target.id && document ? { ...t, document } : t) : [fresh, ...all];
      return { selected: fresh.id, threads: next };
    });
    browse(''); edit(false); show(!!document || (!compact && !!fresh.document));
  }
  function view(p: Turn, write = false) {
    change(t => ({ ...t, document: p.id }));
    show(true); edit(write);
  }
  function switchVersion(p: Turn, index: number) {
    change(t => ({ ...t, turns: t.turns.map(item => item.id === p.id ? { ...item, index } : item) }));
    edit(false);
  }
  async function ask(raw: string, retry?: Turn) {
    const question = raw.trim();
    if (run.current || !question || service === 'detecting') return;
    const job = new AbortController();
    run.current = job;
    const id = makeId();
    const earlier = retry ? thread.turns.slice(0, -1) : thread.turns;
    const turn: Turn = retry ?? { id, question, versions: [], index: 0 };
    change(t => ({ ...t, draft: retry ? t.draft : '', turns: [...earlier, { ...turn, index: turn.versions.length,
      versions: [...turn.versions, { id, text: '', status: 'running' }] }] }));
    if (retry?.id === thread.document) edit(false);
    function receive(status: Reply['status'], chunk = '') {
      if (!job.signal.aborted && job === run.current) patch(id, v => ({ ...v, text: v.text + chunk, status }));
    }
    try {
      const previous = earlier.map(p => ({ question: p.question, reply: p.versions[p.index] }))
        .filter(p => p.reply.status === 'done').slice(-4).flatMap(p => [
          { role: 'user' as const, content: p.question }, { role: 'assistant' as const, content: p.reply.text.slice(-4000) },
        ]);
      for await (const event of stream({ mode: 'chat', question, style, docs: [], previous, revision: turn.versions.length }, service, job.signal)) {
        if (event.type === 'text') receive('running', event.value);
        if (event.type === 'done') receive('done');
      }
    } catch { receive('error'); }
    finally { if (job === run.current) run.current = null; }
  }
  const found = library === 'prompts' ? prompts.filter(p => (p.title + p.text).includes(query)) :
    documents.filter(({ t, p }) => (title(t) + p.question + selectedText(p.versions[p.index])).includes(query));
  const exportChat = () => exportText(title(thread) + '.md', thread.turns.map(p =>
    '## ' + p.question + '\n\n' + p.versions[p.index].text).join('\n\n'));
  const panelHeader = open && doc && version && <>
    {!compact && <><Icon name="file" size={17} /><strong>{siteText("文稿", "Draft")}</strong></>}<span className="lx-spacer" />
    <SegmentedControl label={siteText("文稿模式", "Draft mode")} value={editing ? 'edit' : 'read'} options={[{ value: 'read', label: siteText("阅读", "Read") },
      { value: 'edit', label: siteText("编辑", "Edit"), disabled: version.status === 'running' }]} onChange={v => edit(v === 'edit')} />
    <Tool name="download" label={siteText("下载文稿", "Download draft")} disabled={!selectedText(version).trim()} onClick={() =>
      exportText(title(thread) + '-v' + (doc.index + 1) + '.md', selectedText(version))} />
  </>;
  const panel = open && doc && version && <>
    {compact && <div className="lx-panel-head">{panelHeader}</div>}
    <div className="lx-paper">
      {editing ? <Textarea aria-label={siteText("编辑文稿", "Edit draft")} value={selectedText(version)} onChange={e => {
        const draft = e.target.value;
        patch(version.id, v => ({ ...v, draft }));
      }} /> : <article key={version.id}>
        {version.id === 'example-chat-0' && <Landscape />}
        <Markdown streaming={version.status === 'running'}>{selectedText(version) || siteText("文稿为空，点击编辑开始写作。", "Select Edit to start writing.")}</Markdown>
      </article>}
    </div>
    <div className="lx-panel-foot"><small>{selectedText(version).length} {siteText("字 ·", "chars ·")} {version.draft !== undefined ? saved ? siteText("草稿保存在本机", "Saved on this device") : siteText("未保存", "Unsaved") : siteText("回答原文", "Original response")}</small>
      <span className="lx-spacer" />
      {doc.versions.length > 1 && version.status !== 'running' && <MessageBranch current={doc.index + 1} total={doc.versions.length} onChange={n => switchVersion(doc,n - 1)} />}
      <MessageActions text={selectedText(version)} />
    </div>
  </>;

  return <Workspace {...host} compact={compact} showcase={showcase} mode="chat" records={records} active={selected}
    saved={saved} service={service} create={() => go()} select={id => go(threads.find(t => t.id === id))}
    update={changes => change(t => ({ ...t, ...changes }))} remove={() => go(threads.find(t => t.id !== selected), true)}
    panel={panel} panelTitle={siteText("文稿", "Draft")} panelHeader={panelHeader} closePanel={() => show(false)}
    panelToggle={doc && (panel && !compact ? <Tool name="close" label={siteText("关闭文稿", "Close draft")} expanded onClick={() => show(false)} />
      : <Tool name="file" label={siteText("打开文稿", "Open draft")} expanded={!!panel} drawer={compact} onClick={() => view(doc)} />)}
    tools={<>
      <button type="button" className="lx-plain squircle" onClick={() => { search(''); browse('prompts'); }}><Icon name="book" size={17} animated />{siteText("提示词库", "Prompts")}</button>
      <button type="button" className="lx-plain squircle" onClick={() => { search(''); browse('docs'); }}><Icon name="file" size={17} animated />{siteText("文稿库", "Drafts")}<small>{documents.length}</small></button>
    </>}
    actions={<Tool name="download" label={siteText("导出对话", "Export chat")} disabled={!thread.turns.length || busy} onClick={exportChat} />}>
    <Dialog title={library === 'docs' ? siteText("文稿库", "Drafts") : siteText("提示词库", "Prompts")} open={!!library} onClose={() => browse('')} className="lx-library">
      <SearchField aria-label={siteText("搜索内容", "Search")} placeholder={siteText("搜索标题或正文", "Search titles or content")} value={query} onChange={e => search(e.target.value)} />
      <div className="lx-choices">{found.map(item => 'p' in item ?
        <button key={item.p.id} type="button" className="lx-plain squircle" onClick={() => go(item.t, false, item.p.id)}>
          <Icon name="file" /><span><strong>{title(item.t)}</strong><small>{item.p.question}</small></span><Icon name="right" size={15} /></button> :
        <button key={item.title} type="button" className="lx-plain squircle" onClick={() => {
          change(t => ({ ...t, draft: item.text })); browse('');
        }}><Icon name={item.icon} /><span><strong>{item.title}</strong><small>{item.text}</small></span><Icon name="right" size={15} /></button>)}
        {!found.length && <p>{siteText("没有匹配的内容", "No results")}</p>}
      </div>
    </Dialog>
    {!thread.turns.length ? <Welcome className="lx-welcome" heading="h1"
      title={siteText("今天想写点什么？", "What shall we write?")} description={siteText("先写半句也行，剩下的我们一起想。", "Start with a few words. We’ll take it from there.")}>
      <div className="lx-starters">{prompts.slice(0,4).map(p => <button type="button" key={p.title} className="lx-plain squircle"
        onClick={() => change(t => ({ ...t, draft: p.text }))}><Icon name={p.icon} animated />{p.title}<Icon name="arrow" size={15} /></button>)}</div>
    </Welcome> : <MessageList className="lx-messages" maxHeight="100%" busy={busy} followKey={selected + thread.turns.length}>
      {thread.turns.map((p,i) => {
        const v = p.versions[p.index];
        const running = v.status === 'running';
        const isOpen = open && doc === p;
        const campaign = v.id === 'example-chat-0';
        return <section key={p.id} className="lx-turn">
          <Bubble speaker="user">{p.question}</Bubble>
          <div className="lx-assistant"><Illustration size={44} /><strong>Limi</strong><small>{running ? siteText("正在回答", "Responding") : ''}</small></div>
          {compact && campaign && <Landscape />}
          {running && !v.text ? <Thinking label={siteText("正在准备回答", "Preparing response")} /> :
            !running && (isOpen || (compact && campaign)) && v.text ? <p className="lx-summary">{campaign ? siteText("我把主题定为「把春天装进杯子」。用一张散步地图连接门店与街区，配合两款限定饮品。玩法和排期已经整理进文稿。", "I chose “Spring in a Cup” as the theme. Pair two seasonal drinks with a neighborhood walking map. The draft includes activities and a timeline.") :
              siteText("已在文稿中打开这条回答。可以直接修改内容，原回答会保留。", "Opened in the draft editor. You can edit it and keep the original reply.")}</p> : <Markdown streaming={running}>{v.text}</Markdown>}
          {v.status === 'error' && <p role="alert">{siteText("连接中断，请检查服务后重试。", "Connection lost. Check the service and retry.")}</p>}
          {v.status === 'stopped' && <small>{siteText("已停止生成", "Stopped")}</small>}
          {!running && v.text && <button type="button" className="lx-doc-link lx-plain squircle" onClick={() => view(p, isOpen)}>
            <span className="lx-file-icon squircle"><Icon name="file" size={21} animated /></span>
            <span><strong>{p.id === thread.turns[0].id ? title(thread) : p.question}</strong>
              <small>Markdown · {selectedText(v).length} {siteText("字", "chars")}{v.draft !== undefined && siteText(" · 已编辑", " · Edited")}</small></span>
            <Icon name={isOpen ? 'edit' : 'arrow'} size={17} animated />
          </button>}
          {!running && <div className="lx-actions">
            <MessageActions text={v.text} onRetry={i === thread.turns.length-1 ? () => ask(p.question,p) : undefined}>
              <Feedback value={v.vote} onChange={vote => patch(v.id, old => ({ ...old, vote }))} />
            </MessageActions>
            {p.versions.length > 1 && <MessageBranch current={p.index+1} total={p.versions.length} onChange={n => switchVersion(p,n-1)} />}
          </div>}
        </section>;
      })}
    </MessageList>}
    <div className="lx-composer">
      <Sender value={thread.draft} onChange={draft => change(t => ({ ...t, draft }))} maxLength={4000} onSubmit={message => ask(message)} loading={busy}
        disabled={service === 'detecting'} onCancel={stop} placeholder={siteText("问问 Limi，或继续完善文稿…", "Ask Limi or refine the draft…")} prefix={<>
          <Tool name="book" label={siteText("打开提示词库", "Open prompts")} onClick={() => { search(''); browse('prompts'); }} />
          <ModelPicker label={siteText("回答风格", "Response style")} items={modes} value={style} onChange={setStyle} disabled={busy} />
          {thread.draft && <small>{thread.draft.length} / 4000</small>}
        </>} />
      <small role="status">{serviceLabel[service]} · {service === 'live' ? siteText("问题及最近 4 轮对话将发送至外部模型，可能产生费用", "Your prompt and the last four turns go to an external model. Charges may apply.") : siteText("使用内置示例回答，试试提示词库", "Local replies. Try a prompt from the library.")}</small>
    </div>
  </Workspace>;
}
