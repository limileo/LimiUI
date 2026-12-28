'use client';

import { useEffect, useId, useRef, useState } from 'react';
import {
  useLimiLocale, Artifact, Badge, Button, Checkbox, ComposerWorkspace, ContextUsage, Empty, FileCard, InputGroup, Markdown, MessageBranch,
  ModelPicker, Pagination, PermissionPicker, ReasoningPicker, SearchField, Select, Sender, Sources, Table, Textarea, Thinking, ThoughtChain,
  type ComposerWorkspaceProps, type PermissionPickerProps, type ReasoningPickerProps,
  type ComposerAttachment, type ModelOption, type SenderProps, type SourceItem, type ThoughtChainProps,
} from './index';

export type QueueFile = ComposerAttachment & {
  size: number;
  state: NonNullable<ComposerAttachment['state']>;
};
export type FileQueueProps = {
  items: readonly QueueFile[];
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
  onOpen?: (id: string) => void;
};

export function FileQueue({ items, onRemove, onRetry, onOpen }: FileQueueProps) {
  const { t } = useLimiLocale();
  return <div className="limi-block limi-queue" role="list" aria-label={t('文件队列')}>
    {items.map(item => <div key={item.id} role="listitem">
      <FileCard name={item.name} mimeType={item.type} size={item.size} status={item.state}
        progress={item.progress}
        onOpen={item.state === 'ready' && onOpen ? () => onOpen(item.id) : undefined}
        onRemove={onRemove && (() => onRemove(item.id))}
        onRetry={item.state === 'error' && onRetry ? () => onRetry(item.id) : undefined} />
      {item.error && <small role="alert" className="limi-control-note" data-compact="true">{item.error}</small>}
    </div>)}
  </div>;
}

// 一个队列只运行一项。宿主负责真实传输、权限和已经上传的文件回收。
export type Transfer = (file: File, signal: AbortSignal, report: (percent: number) => void) => Promise<string>;
export function useFileQueue(transfer: Transfer) {
  const { t } = useLimiLocale();
  const [items, update] = useState<(QueueFile & { file: File; result?: string })[]>([]);
  const worker = useRef<{ id: string; abort: AbortController } | null>(null);
  const seq = useRef(0);
  useEffect(() => () => {
    worker.current?.abort.abort();
    worker.current = null;
  }, []);
  useEffect(() => {
    const next = items.find(it => it.state === 'waiting' || it.state === 'uploading');
    if (!next || worker.current) return;
    const job = { id: next.id, abort: new AbortController() };
    worker.current = job;
    function change(patch: Partial<QueueFile> & { result?: string }) {
      if (worker.current === job) update(rows => rows.map(row => row.id === job.id ? { ...row, ...patch } : row));
    }
    change({ state: 'uploading', progress: 0, error: undefined });
    Promise.resolve().then(() => {
      job.abort.signal.throwIfAborted();
      return transfer(next.file, job.abort.signal, n => {
        if (Number.isFinite(n)) change({ progress: Math.max(0, Math.min(100, n)) });
      });
    }).then(result => {
      change({ state: 'ready', progress: 100, result });
      if (worker.current === job) worker.current = null;
    }, () => {
      change({ state: 'error', error: t('处理失败，请重试或移除文件。') });
      if (worker.current === job) worker.current = null;
    });
  }, [items, transfer]);

  return {
    items,
    add(files: readonly File[]) {
      const rows = files.map(file => ({ file, name: file.name, type: file.type, size: file.size, id: String(++seq.current), state: 'waiting' as const }));
      update(prev => [...prev, ...rows]);
    },
    remove(id: string) {
      if (worker.current?.id === id) {
        worker.current.abort.abort();
        worker.current = null;
      }
      update(prev => prev.filter(row => row.id !== id));
    },
    retry(id: string) {
      update(prev => prev.map(row => row.id === id && row.state === 'error' ?
        { ...row, state: 'waiting', error: undefined } : row));
    },
  };
}

export type AIComposerProps = Omit<SenderProps, 'attachments'> & {
  workspace?: Omit<ComposerWorkspaceProps, 'children' | 'context'>;
  queue?: FileQueueProps;
  attachmentLayout?: 'tiles' | 'list';
  models?: readonly ModelOption[];
  model?: string;
  onModelChange?: (id: string) => void;
  permission?: PermissionPickerProps;
  reasoning?: Omit<ReasoningPickerProps, 'modelPicker' | 'variant'>;
  context?: { used: number; limit: number };
};
export function AIComposer({ queue, attachmentLayout = 'tiles', models, model, onModelChange,
  workspace, permission, reasoning, context, prefix, ...sender }: AIComposerProps) {
  const { t } = useLimiLocale();
  const failed = queue?.items.find(item => item.state === 'error');
  const blocked = context && context.used > context.limit ? t('已超过上下文上限，请缩短内容。')
    : permission?.value === 'full-access' && !permission.allowFullAccess ? t('当前不可用完全访问，请重新选择权限。')
    : reasoning?.efforts && !reasoning.efforts.includes(reasoning.value) ? t('请选择当前模型支持的推理强度。')
    : failed ? failed.name + (queue?.onRetry ? t(' 处理失败，请重试或移除。') : t(' 处理失败，请移除。'))
    : queue?.items.some(item => item.state !== 'ready') ? t('正在处理附件，可以继续输入。') : '';
  const locked = sender.disabled || sender.loading;
  const picker = models && model && onModelChange ? { items: models, value: model, onChange: onModelChange } : undefined;
  const input = <Sender {...sender} attachments={attachmentLayout === 'tiles' ? queue : undefined}
    submitDisabled={sender.submitDisabled || Boolean(blocked)} prefix={<>
      {permission && <PermissionPicker {...permission} disabled={locked || permission.disabled} />}
      {workspace && prefix}
      {picker && (!reasoning || reasoning.disabled) && <ModelPicker {...picker} disabled={locked} />}
      {reasoning && <ReasoningPicker {...reasoning} modelPicker={reasoning.disabled ? undefined : picker}
        disabled={locked || reasoning.disabled} />}
      {!workspace && prefix}
      {!workspace && context && <ContextUsage {...context} compact />}
    </>} />;
  return <div className="limi-block limi-composer">
    {attachmentLayout === 'list' && !!queue?.items.length && <FileQueue {...queue} />}
    {blocked && <small role="status">{blocked}</small>}
    {workspace ? <ComposerWorkspace {...workspace} context={context} disabled={locked || workspace.disabled}>
      {input}
    </ComposerWorkspace> : input}
  </div>;
}

export function AgentProgress({
  items,
  onRetry,
  compact,
  note,
  ...props
}: ThoughtChainProps & { compact?: boolean; note?: string }) {
  const { t } = useLimiLocale();
  const error = items.some((item) => item.status === 'error');
  const done = items.filter((item) => item.status === 'success').length;
  const status = error
    ? 'error'
    : items.some((item) => item.status === 'stopped')
      ? 'stopped'
      : done === items.length
        ? 'success'
        : 'running';
  return (
    <Thinking
      status={status}
      defaultOpen={!compact}
      showDuration={!compact}
      label={
        { error: t('执行失败'), running: t('执行中'), success: t('已完成'), stopped: t('已停止') }[status] +
        ' · ' +
        done +
        '/' +
        items.length +
        (note ? ' · ' + note : '')
      }
    >
      <ThoughtChain {...props} items={items} onRetry={onRetry} />
    </Thinking>
  );
}

export type WebSearchProps = {
  query: string;
  status: 'running' | 'error' | 'success' | 'stopped';
  results: readonly (SourceItem & { status?: 'pending' | 'reading' | 'read' | 'cited' | 'error' })[];
  visibleCount?: number;
  onRetry?: () => void;
};
export function WebSearch({ query, status, results, visibleCount, onRetry }: WebSearchProps) {
  const { t } = useLimiLocale();
  const [showAll, expand] = useState(false);
  useEffect(() => expand(false), [query]);
  const count = visibleCount && visibleCount >= 1 ? Math.floor(visibleCount) : results.length;
  const states = { pending: t('等待读取'), reading: t('阅读中'), read: t('已读'), cited: t('已引用'), error: t('读取失败') };
  const sources = results
    .slice(0, showAll ? results.length : count)
    .map((r) =>
      r.status ? { ...r, description: [states[r.status], r.description].filter(Boolean).join(' · ') } : r,
    );
  const label = { running: t('正在搜索'), error: t('搜索中断'), success: t('搜索完成'), stopped: t('已停止') }[status];
  return (
    <div className="limi-block">
      <Thinking status={status} label={label + ' · ' + results.length + t(' 条结果')} defaultOpen>
        <strong>{query}</strong>
        {!!results.length && <Sources items={sources} label={t('网页来源')} />}
        {count < results.length && (
          <Button size="sm" variant="ghost" aria-expanded={showAll} onClick={() => expand(!showAll)}>
            {showAll ? t('收起结果') : t('显示其余 {0} 条', results.length - count)}
          </Button>
        )}
        {!results.length && status === 'success' && <Empty scene="search" size="sm" />}
      </Thinking>
      {(status === 'error' || status === 'stopped') && onRetry && (
        <Button size="sm" variant="soft" onClick={onRetry}>
          {t('重新搜索')}
        </Button>
      )}
    </div>
  );
}

export type Reference = SourceItem & { excerpt?: string };
export type SourceViewerProps = { items: readonly Reference[]; selected: string; onSelect: (id: string) => void };
export function SourceViewer({ items, selected, onSelect }: SourceViewerProps) {
  const { t } = useLimiLocale();
  const source = items.find(item => item.id === selected);
  return <div className="limi-block limi-sources-view">
    {source && <section className="squircle" aria-live="polite">
      <strong>{source.title}</strong>
      <p>{source.excerpt || source.description || t('原文暂时不可用')}</p>
    </section>}
    {items.length ? <Sources items={items} onSelect={onSelect} /> : <Empty size="sm" scene="search" title={t('暂时没有来源')} description={t('检索完成后可核对原文。')} />}
  </div>;
}

export type ArtifactWorkspaceProps = {
  title: string;
  versions: readonly string[];
  index: number;
  onChange: (index: number) => void;
  onExport?: (text: string) => void;
};
export function ArtifactWorkspace({ title, versions, index, onChange, onExport }: ArtifactWorkspaceProps) {
  const text = versions[index];
  if (text === undefined) return <Empty scene="drafts" size="sm" />;
  return <div className="limi-block">
    <MessageBranch current={index + 1} total={versions.length} onChange={page => onChange(page - 1)} />
    <Artifact title={title} code={text} language="Markdown" preview={<Markdown>{text}</Markdown>}
      onDownload={onExport && (() => onExport(text))} />
  </div>;
}

export type CompareAnswer = { id: string; label: string; text: string; duration?: number; tokens?: number };
export function ModelCompare({ answers, onPick, selected }: {
  answers: readonly CompareAnswer[]; onPick: (id: string) => void; selected?: string;
}) {
  const { t } = useLimiLocale();
  return <div className="limi-block limi-compare">{answers.map(answer =>
    <section className="squircle" key={answer.id} data-selected={selected === answer.id}>
      <strong>{answer.label}</strong>
      <Markdown>{answer.text}</Markdown>
      <small>{[answer.duration != null && answer.duration + ' ms', answer.tokens != null && answer.tokens + ' tokens'].filter(Boolean).join(' · ')}</small>
      <Button variant={selected === answer.id ? 'primary' : 'soft'} aria-pressed={selected === answer.id} onClick={() => onPick(answer.id)}>
        {selected === answer.id ? t('已采用') : t('采用此回答')}</Button>
    </section>)}</div>;
}

export type AgentConfig = { name: string; instructions: string; model: string };
export function AgentBuilder({ value, models, onChange, onSave }: {
  value: AgentConfig; models: readonly ModelOption[]; onChange: (config: AgentConfig) => void; onSave: (config: AgentConfig) => void;
}) {
  const { t } = useLimiLocale();
  return <form className="limi-block" onSubmit={event => {
    event.preventDefault();
    if (value.name.trim() && value.instructions.trim()) onSave(value);
  }}>
    <InputGroup label={t('助手名称')} required maxLength={40} value={value.name} onChange={e => onChange({ ...value, name: e.target.value })} />
    <Textarea required aria-label={t('助手指令')} placeholder={t('给助手一条具体的工作指令')} value={value.instructions}
      onChange={e => onChange({ ...value, instructions: e.target.value })} />
    <div className="limi-block-tools">
      <ModelPicker value={value.model} items={models} onChange={model => onChange({ ...value, model })} />
      <Button type="submit" disabled={!value.name.trim() || !value.instructions.trim()}>{t('保存配置')}</Button>
    </div>
  </form>;
}

export type TrendPoint = { label: string; value: number };
export function TrendChart({ points, unit: unitProp, title }: { points: readonly TrendPoint[]; unit?: string; title: string }) {
  const { t } = useLimiLocale();
  const unit = unitProp ?? t('次');
  const [hover, setHover] = useState<number>();
  const id = useId().replace(/:/g, '');
  if (!points.length) return <Empty scene="filter" size="sm" />;
  const max = Math.max(1, ...points.map(p => p.value));
  const index = hover != null && points[hover] ? hover : points.length - 1;
  const width = 600, height = 150, inset = 6;
  const span = width - 2 * inset;
  const x = (i: number) => points.length === 1 ? width / 2 : inset + i * span / (points.length - 1);
  const y = (i: number) => 139 - 125 * points[i].value / max;
  const d = points.map((_, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(i)).join(' ');
  return <div className="limi-block limi-trend">
    <div className="limi-block-tools"><strong>{title}</strong>
      <output>{points[index].label}　{points[index].value.toLocaleString()} {unit}</output></div>
    <svg role="img" aria-label={title} onPointerMove={event => {
      const box = event.currentTarget.getBoundingClientRect();
      const position = ((event.clientX - box.left) * width / box.width - inset) / span;
      setHover(Math.max(0, Math.min(points.length - 1, Math.round(position * (points.length - 1)))));
    }} onPointerLeave={() => setHover(undefined)}>
      {/* 仅缩放绘图区。外层圆点用百分比对齐折线，半径和描边保持固定像素。 */}
      <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <defs><linearGradient x2="0" y2="1" id={id}>
          <stop stopColor="currentColor" stopOpacity=".15" /><stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient></defs>
        {[28, 83, 139].map(n => <path key={n} d={'M' + inset + ' ' + n + 'H' + (width - inset)} stroke="var(--limi-border-divider)" />)}
        <path d={d + 'V139H' + x(0) + 'Z'} fill={'url(#' + id + ')'} />
        <path d={d} stroke="currentColor" fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        <path d={'M' + x(index) + ' 139V' + y(index)} stroke="currentColor" strokeDasharray="3 4" opacity=".36" />
      </svg>
      <circle cx={x(index) / width * 100 + '%'} cy={y(index) / height * 100 + '%'}
        r="4" fill="currentColor" stroke="var(--limi-surface)" strokeWidth="2" pointerEvents="none" />
    </svg>
    <div className="limi-block-tools"><small>{points[0].label}</small>
      <div><Button variant="ghost" size="sm" disabled={!index} onClick={() => setHover(index - 1)} aria-label={t('上一个数据点')}>←</Button>
      <Button variant="ghost" size="sm" disabled={index === points.length - 1} onClick={() => setHover(index + 1)} aria-label={t('下一个数据点')}>→</Button></div>
      <small>{points[points.length - 1].label}</small></div>
  </div>;
}

export type UsageRow = { id: string; name: string; type: string; requests: number; latency: number; available: boolean };
export function UsageDashboard({ rows, pageSize = 5, onExport }: {
  rows: readonly UsageRow[]; pageSize?: number; onExport?: (rows: UsageRow[]) => void;
}) {
  const { t } = useLimiLocale();
  const [text, search] = useState('');
  const [type, filter] = useState('');
  const [asc, sort] = useState(false);
  const [selected, select] = useState<string[]>([]);
  const [page, changePage] = useState(1);
  const matched = rows.filter(row => (!type || row.type === type) && row.name.toLowerCase().includes(text.trim().toLowerCase()))
    .sort((a, b) => (asc ? 1 : -1) * (a.requests - b.requests));
  const size = Math.max(1, Math.floor(pageSize));
  const count = Math.ceil(matched.length / size);
  const current = Math.max(1, Math.min(count, page));
  const visible = matched.slice((current - 1) * size, current * size);
  const chosen = matched.filter(row => selected.includes(row.id));
  const all = visible.length > 0 && visible.every(row => selected.includes(row.id));
  function reset() { changePage(1); select([]); }
  function toggle(ids: string[], checked: boolean) {
    select(prev => checked ? [...new Set([...prev, ...ids])] : prev.filter(id => !ids.includes(id)));
  }
  return <section className="limi-block limi-usage">
    <div className="limi-block-tools">
      <SearchField aria-label={t('搜索模型')} placeholder={t('搜索模型')} value={text} onChange={e => { search(e.target.value); reset(); }} />
      <Select aria-label={t('模型类型')} value={type} onChange={e => { filter(e.target.value); reset(); }}>
        <option value="">{t('全部类型')}</option>
        {[...new Set(rows.map(row => row.type))].map(value => <option key={value} value={value}>{value}</option>)}
      </Select>
      <Button variant="soft" onClick={() => { search(''); filter(''); sort(false); reset(); }}>{t('重置')}</Button>
    </div>
    {visible.length ? <Table aria-label={t('模型用量')}>
      <thead><tr><th><Checkbox aria-label={t('选择本页')} checked={all} ref={el => {
        if (el) el.indeterminate = !all && visible.some(row => selected.includes(row.id));
      }} onChange={e => toggle(visible.map(row => row.id), e.target.checked)} /></th>
        <th>{t('模型')}</th><th>{t('类型')}</th>
        <th aria-sort={asc ? 'ascending' : 'descending'}><button type="button" onClick={() => { sort(!asc); changePage(1); }}>
          {t('调用次数')}
          <svg aria-hidden width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M8 2v12m-4-4 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button></th>
        <th>{t('耗时')}</th><th>{t('状态')}</th></tr></thead>
      <tbody>{visible.map(row => <tr key={row.id}>
        <td><Checkbox aria-label={t('选择 ') + row.name} checked={selected.includes(row.id)} onChange={e => toggle([row.id], e.target.checked)} /></td>
        <td>{row.name}</td><td>{row.type}</td><td>{row.requests.toLocaleString()}</td>
        <td>{row.latency} ms</td><td><Badge tone={row.available ? 'success' : 'neutral'}>{row.available ? t('可用') : t('暂停')}</Badge></td>
      </tr>)}</tbody></Table> : <Empty scene="filter" size="sm" />}
    <div className="limi-block-tools">
      <small role="status">{matched.length} {t('个模型 · 已选')} {chosen.length} {t('项')}</small>
      {count > 1 && <Pagination count={count} page={current} onChange={changePage} />}
      {onExport && <Button variant="secondary" size="sm" disabled={!matched.length}
        onClick={() => onExport(chosen.length ? chosen : matched)}>{chosen.length ? t('导出所选') : t('导出全部结果')}</Button>}
    </div>
  </section>;
}
