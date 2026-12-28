'use client';
import { otherSampleText, siteText } from '../language';

import { useEffect, useRef, useState } from 'react';
import { Button, InputGroup, Markdown, Textarea, ToolApproval } from '@/components/ui';
import { SourceViewer } from '@/components/ui/blocks';
import { answer, interviewTopics, sampleDocs } from './engine';
import { exportText, makeId, persist, serviceLabel, stored, stream, useService } from './stream';
import { Tool, useCompact, Workspace, type TemplateProps } from './workspace';

type Study = {
  id: string; title: string; starred?: boolean; question: string; note: string; report: string;
};
const docs = sampleDocs();
const topics = interviewTopics(docs);
const cache = 'interview-demo-v1';
const newStudy = (): Study => ({ id: makeId(), title: siteText("新研究", "New study"), question: '', report: '', note: '' });
function initialStudies(localize = siteText): Study[] {
  return [localize("首屏搜索体验", "Finding search"), localize("报告导出需求", "Export requests")].map((title, i) => {
    const question = i ? localize("如何改进报告导出？", "How can we improve exports?") : localize("访谈中最应该优先改进什么？", "What should we improve first?");
    return { id: String(i), title, question, note: '',
      report: answer({ question, docs: sampleDocs(localize), mode: 'research', style: 'detail', revision: 0 }, localize) };
  });
}
function valid(value: Study[]) {
  return Array.isArray(value) && value.length > 0 && value.every(s => s && typeof s.id === 'string'
    && [s.title,s.question,s.note,s.report].every(field => typeof field === 'string'))
    && new Set(value.map(s => s.id)).size === value.length;
}

function restoreStudies() {
  const current = initialStudies();
  const previous = initialStudies(otherSampleText);
  const saved = stored(cache, current, valid);
  for (const study of saved) {
    const i = previous.findIndex(sample => sample.id === study.id);
    if (i < 0) continue;
    for (const key of ['title', 'question', 'report'] as const) {
      if (study[key] === previous[i][key]) study[key] = current[i][key];
    }
  }
  return saved;
}

export function InterviewDesk({showcase = false, ...props}: TemplateProps) {
  const compact = useCompact(showcase);
  const service = useService(showcase);
  const [studies, setStudies] = useState(() => showcase ? initialStudies() : restoreStudies());
  const [active, setActive] = useState(studies[0].id);
  const [saved, setSaved] = useState(true);
  const [phase, setPhase] = useState<'ready'|'confirm'|'running'>('ready');
  const [notice, setNotice] = useState('');
  const [source, setSource] = useState<string | null>(compact ? null : docs[0].id);
  const [draft, setDraft] = useState('');
  const controller = useRef<AbortController | null>(null);
  const study = studies.find(item => item.id === active)!;
  const running = phase === 'running';
  const update = (patch: Partial<Study>) => setStudies(list =>
    list.map(s => s.id === active ? {...s,...patch} : s));
  useEffect(() => {
    if (!showcase) setSaved(persist(cache, studies));
  }, [studies,showcase]);
  useEffect(() => () => controller.current?.abort(), []);

  function reset(id: string) {
    controller.current?.abort();
    setActive(id);
    setPhase('ready');
    setDraft('');
    setNotice('');
    if (compact) setSource(null);
  }
  function add() {
    const created = newStudy();
    setStudies(list => [created,...list]);
    reset(created.id);
  }
  function remove() {
    const remaining = studies.filter(s => s.id !== active);
    if (!remaining.length) remaining.push(newStudy());
    setStudies(remaining);
    reset(remaining[0].id);
  }
  async function generate() {
    const task = new AbortController();
    controller.current = task;
    setDraft('');
    setPhase('running');
    setNotice('');
    let text = '';
    try {
      const data = { question:study.question.trim(), mode:'research' as const, docs, style:'detail', revision:0 };
      for await (const event of stream(data, service, task.signal)) {
        if (task.signal.aborted) return;
        if (event.type === 'error') throw Error(event.value);
        if (event.type === 'text') {
          text += event.value;
          setDraft(text);
        }
        if (event.type === 'done') {
          update({report:text, title:study.title === siteText("新研究", "New study") ? data.question.slice(0,22) : study.title});
        }
      }
    } catch (e) {
      if (!task.signal.aborted) setNotice(e instanceof Error ? e.message : siteText("请重试", "Try again"));
    } finally {
      if (!task.signal.aborted) setPhase('ready');
    }
  }
  const panel = source && <div className="lx-source-body">
    <SourceViewer items={docs} selected={source} onSelect={setSource} />
  </div>;
  return <Workspace {...props} mode="research" active={active} showcase={showcase} compact={compact}
    records={studies.map(s => ({...s, search:[s.title,s.question,s.report,s.note].join(' ')}))}
    select={reset} update={update} create={add} remove={remove} saved={saved} service={service}
    panel={panel} panelTitle={siteText("访谈原文", "Transcript")} closePanel={() => setSource(null)}
    panelToggle={source && !compact ? <Tool name="close" label={siteText("关闭原文", "Close transcript")} expanded onClick={() => setSource(null)} />
      : <Tool label={siteText("核对原文", "View source")} name="book" expanded={!!source} drawer={compact} onClick={() => setSource(docs[0].id)} />}
    actions={<Tool label={siteText("导出报告", "Export report")} name="download" disabled={!study.report || running}
      onClick={() => exportText(study.title + '.md', ['# ' + study.title, study.question, study.report, siteText("## 笔记", "## Notes"), study.note].join('\n\n'))} />}>
    <div className="lx-report-scroll" key={active}>
      <article className="lx-report lx-interviews">
        <div>
          <div className="lx-report-meta">{siteText("用户访谈 ·", "Interviews ·")} {docs.length} {siteText("份模拟记录 ·", "sample files ·")} {serviceLabel[service]}</div>
          <h1>{study.title}</h1>
        </div>
        <div className="lx-interview-topics">
          {topics.map(({term,ids}) => <button type="button" className="lx-plain squircle" key={term}
            onClick={() => setSource(ids[0])}>
            <span>{term} {siteText("· 查看原文", "· View source")}</span><strong>{ids.length} {siteText("人", "people")}</strong>
            <span className="lx-meter"><i style={{width: (ids.length / docs.length * 100) + '%'}} /></span>
          </button>)}
        </div>
        <form className="lx-interview-form" onSubmit={e => {
          e.preventDefault();
          if (study.question.trim() && phase === 'ready') { setNotice(''); setPhase('confirm'); }
        }}>
          <InputGroup label={siteText("研究问题", "Question")} placeholder={siteText("向这组访谈提一个问题", "Ask about these interviews")} value={study.question}
            maxLength={4000} disabled={phase !== 'ready'} onChange={e => update({question:e.target.value})} />
          {phase === 'ready' && <Button type="submit" disabled={!study.question.trim() || service==='detecting' || service==='unavailable'}>
            {study.report ? siteText("重新分析", "Run again") : siteText("开始分析", "Analyze")}</Button>}
          {running && <Button type="button" variant="secondary" onClick={() => {
            controller.current?.abort(); setPhase('ready'); setNotice(siteText("已停止，本次结果未保存。", "Stopped. Results were discarded."));
          }}>{siteText("停止", "Stop")}</Button>}
        </form>
        {phase === 'confirm' && <ToolApproval title={siteText("允许本次分析读取 8 份模拟访谈？", "Read 8 sample interviews for this analysis?")}
          description={service === 'live' ? siteText("问题和访谈将发送至已配置的外部模型。", "Your question and interviews will be sent to the configured model.") : siteText("使用演示数据，不会访问你的文件。", "Uses sample data only. Your files stay private.")}
          onApprove={generate} onReject={() => { setPhase('ready'); setNotice(siteText("已取消本次分析。", "Analysis canceled.")); }} />}
        {notice && <small role="status">{notice}</small>}
        {(study.report || running) && <Markdown streaming={running}>{running ? draft : study.report}</Markdown>}
        <label className="lx-label">{siteText("研究笔记", "Notes")}<Textarea placeholder={siteText("记录你的判断，随报告一起导出", "Add your thoughts to the report")} value={study.note}
          rows={3} onChange={e => update({note:e.target.value})} /></label>
      </article>
    </div>
  </Workspace>;
}
