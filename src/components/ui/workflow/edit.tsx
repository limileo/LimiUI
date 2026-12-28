'use client';

import { useLimiLocale } from '../locale';
import { useCallback, useRef, useEffect, useState, useId } from 'react';
import { Button } from '../actions';
import { Icon } from '../icons';
import { Textarea } from '../inputs/text';

type Part = { type: 'same' | 'add' | 'delete'; text: string };
function split(text: string, lines: boolean) {
  return lines ? (text.match(/[^\n]*\n|[^\n]+$/g) ?? []) : (text.match(/[a-zA-Z0-9_]+|\s+|./gu) ?? []);
}
// 先剥离相同首尾。大段替换只标记中间整块，限制比较时的内存开销。
export function differences(before: string, after: string, lines: boolean) {
  const a = split(before, lines),
    b = split(after, lines);
  let first = 0,
    m = a.length,
    n = b.length;
  while (first < m && first < n && a[first] === b[first]) first++;
  while (m > first && n > first && a[m - 1] === b[n - 1]) {
    m--;
    n--;
  }
  const parts: Part[] = [];
  function append(type: Part['type'], text: string) {
    if (!text) return;
    const last = parts[parts.length - 1];
    if (last?.type === type && !lines) last.text += text;
    else parts.push({ type, text });
  }
  for (let i = 0; i < first; i++) append('same', a[i]);
  const w = n - first + 1;
  if ((m - first + 1) * w > 320000) {
    for (let i = first; i < m; i++) append('delete', a[i]);
    for (let i = first; i < n; i++) append('add', b[i]);
  } else {
    const lcs = new Uint32Array((m - first + 1) * w);
    const at = (i: number, j: number) => (i - first) * w + j - first;
    for (let i = m - 1; i >= first; i--)
      for (let j = n - 1; j >= first; j--) {
        lcs[at(i, j)] =
          a[i] === b[j] ? 1 + lcs[at(i + 1, j + 1)] : Math.max(lcs[at(i + 1, j)], lcs[at(i, j + 1)]);
      }
    let i = first,
      j = first;
    while (i < m || j < n) {
      if (i < m && j < n && a[i] === b[j]) {
        append('same', a[i++]);
        j++;
      } else if (i < m && (j >= n || lcs[at(i + 1, j)] >= lcs[at(i, j + 1)])) append('delete', a[i++]);
      else append('add', b[j++]);
    }
  }
  for (let i = m; i < a.length; i++) append('same', a[i]);
  return parts;
}

export type DiffFile = {
  id: string;
  name: string;
  before: string;
  after: string;
  mode?: 'lines' | 'text';
  decision?: 'accept' | 'reject';
};
export type DiffViewProps = {
  files: readonly DiffFile[];
  onDecision?: (id: string, decision: 'accept' | 'reject' | 'reset') => void;
  compact?: boolean;
};
export function DiffView({ files, onDecision, compact }: DiffViewProps) {
  const { t } = useLimiLocale();
  if (!files.length)
    return (
      <div className="limi-flow squircle" role="status">
        {t('没有待审阅的修改')}
      </div>
    );
  return (
    <div className="limi-diffs">
      {files.map((f) => {
        const lines = f.mode !== 'text';
        const parts = differences(f.before, f.after, lines);
        const count = (type: Part['type']) =>
          parts.reduce(
            (total, p) => (p.type === type ? total + (lines ? 1 : Array.from(p.text).length) : total),
            0,
          );
        const same = f.before === f.after;
        return (
          <section
            key={f.id}
            className="limi-flow limi-diff squircle"
            data-compact={compact}
            aria-label={f.name}
          >
            <details open={!compact}>
              <summary>
                <Icon name="right" size={14} />
                <strong>{f.name}</strong>
                {same ? (
                  <small>{t('无变化')}</small>
                ) : (
                  <small>
                    <ins>+{count('add')}</ins> <del>−{count('delete')}</del> {lines ? t('行') : t('字')}
                  </small>
                )}
              </summary>
              <div className="limi-diff-body" data-lines={lines} tabIndex={0}>
                {parts.map((p, i) => {
                  const Tag = p.type === 'same' ? 'span' : p.type === 'add' ? 'ins' : 'del';
                  return (
                    <Tag key={i}>
                      {lines && <i aria-hidden>{p.type === 'same' ? ' ' : p.type === 'add' ? '+' : '−'}</i>}
                      {p.text}
                    </Tag>
                  );
                })}
              </div>
            </details>
            {!same && (f.decision || onDecision) && (
              <footer>
                {f.decision ? (
                  <>
                    <span role="status">{f.decision === 'accept' ? t('已接受') : t('已拒绝')}</span>
                    {onDecision && (
                      <Button size="sm" variant="ghost" onClick={() => onDecision(f.id, 'reset')}>
                        {t('撤销')}
                      </Button>
                    )}
                  </>
                ) : (
                  <>
                    <Button size="sm" variant="ghost" onClick={() => onDecision?.(f.id, 'reject')}>
                      {t('拒绝')}
                    </Button>
                    <Button size="sm" onClick={() => onDecision?.(f.id, 'accept')}>
                      {t('接受')}
                    </Button>
                  </>
                )}
              </footer>
            )}
          </section>
        );
      })}
    </div>
  );
}

export type InlineEditProps = {
  value: string;
  onChange: (value: string, reason: 'input' | 'accept') => void;
  onRewrite: (selected: string, action: string, signal: AbortSignal) => string | Promise<string>;
  actions?: readonly string[];
  label?: string;
  rows?: number;
  placeholder?: string;
  className?: string;
};
export function InlineEdit({
  value,
  onChange,
  onRewrite,
  actions: actionsProp,
  label: labelProp,
  rows = 6,
  placeholder,
  className = '',
}: InlineEditProps) {
  const { t } = useLimiLocale();
  const actions = actionsProp ?? [t('精简'), t('润色')];
  const label = labelProp ?? t('编辑文稿');
  const ref = useRef<HTMLTextAreaElement>(null);
  const request = useRef<AbortController | undefined>(undefined);
  const [range, select] = useState<{ start: number; end: number; source: string }>();
  const [result, show] = useState<string>();
  const [status, set] = useState('');
  const [busy, wait] = useState(false);
  const uid = useId();
  const selected = range?.source === value ? range : undefined;
  const text = selected ? value.slice(selected.start, selected.end) : '';
  function clear() {
    request.current?.abort();
    request.current = undefined;
    show(undefined);
    set('');
    wait(false);
  }
  useEffect(
    () => () => {
      request.current?.abort();
    },
    [],
  );
  useEffect(() => {
    clear();
    select(undefined);
  }, [value]);
  const read = useCallback(() => {
    const el = ref.current;
    if (!el || busy || result !== undefined) return;
    const start = el.selectionStart,
      end = el.selectionEnd;
    if (start === range?.start && end === range.end && value === range.source) return;
    clear();
    select(start === end ? undefined : { start, end, source: value });
  }, [busy, result, range, value]);
  // 部分触控和辅助技术选区不会触发 React 的鼠标或键盘选择事件。
  useEffect(() => {
    const field = ref.current;
    if (!field) return;
    function syncSelection() {
      if (document.activeElement === field) read();
    }
    field.addEventListener('selectionchange', syncSelection);
    return () => field.removeEventListener('selectionchange', syncSelection);
  }, [read]);
  useEffect(() => {
    if (result === undefined) return;
    const host = ref.current?.parentElement;
    if (document.activeElement === document.body || host?.contains(document.activeElement)) {
      host?.querySelector<HTMLElement>('summary')?.focus();
    }
  }, [result]);
  async function run(action: string) {
    if (!selected || !text.trim() || request.current) return;
    const ctl = new AbortController();
    request.current = ctl;
    wait(true);
    set('');
    try {
      const next = await onRewrite(text, action, ctl.signal);
      if (!ctl.signal.aborted) {
        if (next === text) set(t('当前规则没有生成改动，请换个选区或改写方式。'));
        else if (!next.trim()) set(t('没有收到改写结果，请重试。'));
        else show(next);
      }
    } catch {
      if (!ctl.signal.aborted) set(t('改写失败，已保留原文。请重试。'));
    } finally {
      if (request.current === ctl) {
        request.current = undefined;
        wait(false);
      }
    }
  }
  function finish(accept = false) {
    if (!selected) return;
    const replace = accept && result !== undefined ? result : text;
    clear();
    // 恢复同一段选区时浏览器可能不再发出 selectionchange，工具栏需同步保留。
    const keepSelection = !accept && (busy || result !== undefined);
    select(keepSelection ? selected : undefined);
    if (accept) onChange(value.slice(0, selected.start) + replace + value.slice(selected.end), 'accept');
    const pos = selected.start + replace.length;
    requestAnimationFrame(() => {
      ref.current?.focus();
      ref.current?.setSelectionRange(keepSelection ? selected.start : pos, pos);
    });
  }
  return (
    <div
      className={'limi-inline ' + className}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && selected) {
          e.stopPropagation();
          finish();
        }
      }}
    >
      <Textarea
        ref={ref}
        aria-label={label}
        aria-describedby={uid}
        value={value}
        rows={rows}
        placeholder={placeholder}
        onChange={(e) => {
          clear();
          select(undefined);
          onChange(e.target.value, 'input');
        }}
        onSelect={read}
      />
      <div id={uid} className="limi-inline-bar">
        {text.trim() ? (
          <>
            <small>{t('已选')} {Array.from(text).length} {t('字')}</small>
            {busy ? (
              <>
                <span role="status">{t('改写中…')}</span>
                <Button size="sm" variant="ghost" onClick={() => finish()}>
                  {t('取消')}
                </Button>
              </>
            ) : result === undefined ? (
              <>
                {actions.map((a) => (
                  <Button key={a} variant="soft" size="sm" onClick={() => run(a)}>
                    {a}
                  </Button>
                ))}
              </>
            ) : null}
          </>
        ) : (
          <>
            <small>{t('选中文字进行改写')}</small>
            <Button
              size="sm"
              variant="ghost"
              disabled={!value.trim()}
              onClick={() => {
                ref.current?.focus();
                ref.current?.select();
                read();
              }}
            >
              {t('选择全文')}
            </Button>
          </>
        )}
      </div>
      {status && <small role="status">{status}</small>}
      {selected && result !== undefined && (
        <DiffView
          files={[{ id: uid, name: t('改写建议'), mode: 'text', before: text, after: result }]}
          onDecision={(_, d) => finish(d === 'accept')}
        />
      )}
    </div>
  );
}
