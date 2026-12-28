'use client';

import { useLimiLocale } from '../locale';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Button } from '../actions';
import { Icon } from '../icons';
import { Checkbox } from '../inputs/checkbox';
import { Input } from '../inputs/text';
import { Sparkline } from '../charts';
import { MemoryRow } from './memory-row';

export type PlanStep = {
  id: string;
  title: string;
  description?: string;
  selected: boolean;
  required?: boolean;
  dependsOn?: readonly string[];
};
export type AgentPlanProps = {
  items: readonly PlanStep[];
  onChange: (items: PlanStep[]) => void;
  onRun: (items: PlanStep[]) => void;
  disabled?: boolean;
  title?: string;
  compact?: boolean;
};
function chosen(step: PlanStep) {
  return step.required || step.selected;
}
function planError(items: readonly PlanStep[], t: ReturnType<typeof useLimiLocale>['t']) {
  const ids = new Set<string>();
  for (const step of items) {
    if (!step.id || ids.has(step.id)) return t('请为每一步指定不同的标识。');
    if ((step.dependsOn ?? []).some((id) => !ids.has(id)))
      return t('前置步骤必须排在「{0}」之前。', step.title);
    ids.add(step.id);
  }
  return '';
}
export function AgentPlan({ items, onChange, onRun, title: titleProp, disabled, compact }: AgentPlanProps) {
  const { t } = useLimiLocale();
  const title = titleProp ?? t('执行计划');
  const active = items.filter(chosen);
  const reason = planError(items, t);
  const chosenIds = new Set(active.map((step) => step.id));
  const missing = active.flatMap((s) => s.dependsOn ?? []).find((id) => !chosenIds.has(id));
  const note =
    reason || (missing ? t('请先勾选前置步骤「{0}」。', items.find((s) => s.id === missing)?.title ?? missing) : '');
  function canSwap(i: number, offset: number) {
    const j = i + offset;
    if (!items[j]) return;
    const earlier = items[Math.min(i, j)],
      later = items[Math.max(i, j)];
    return !later.dependsOn?.includes(earlier.id);
  }
  return (
    <section aria-label={title} className="limi-flow limi-plan squircle" data-compact={compact}>
      <header>
        <strong>{title}</strong>
        <small>
          {t('已选')} {active.length} / {items.length}
        </small>
      </header>
      <ol>
        {items.map((item, i) => (
          <li key={item.id} data-selected={!!chosen(item)}>
            <Checkbox
              checked={!!chosen(item)}
              disabled={disabled || item.required}
              onChange={(e) =>
                onChange(items.map((s) => (s.id === item.id ? { ...s, selected: e.target.checked } : s)))
              }
              label={
                <>
                  <b>
                    {item.title}
                    {item.required && t(' · 必选')}
                  </b>
                  {item.description && <small>{item.description}</small>}
                </>
              }
            />
            {[-1, 1].map((dir) => {
              const allowed = canSwap(i, dir);
              return (
                <Button
                  size="sm"
                  variant="ghost"
                  key={dir}
                  disabled={disabled || !allowed}
                  aria-label={t(dir === 1 ? '下移{0}' : '上移{0}', item.title)}
                  onClick={() => {
                    const next = [...items];
                    [next[i], next[i + dir]] = [next[i + dir], next[i]];
                    onChange(next);
                  }}
                >
                  <Icon name="down" size={14} className={dir === -1 ? 'limi-up' : ''} />
                </Button>
              );
            })}
          </li>
        ))}
      </ol>
      {note && <small role="alert">{note}</small>}
      <Button
        disabled={disabled || !active.length || !!note}
        onClick={() => onRun(active.map((s) => (s.selected ? s : { ...s, selected: true })))}
      >
        {t('运行计划')} <Icon name="arrow" animated size={15} />
      </Button>
    </section>
  );
}

export type MemoryItem = { id: string; text: string; scope: 'session' | 'persistent'; source?: string };
export type MemoryChipsProps = {
  items: readonly MemoryItem[];
  onChange: (items: MemoryItem[]) => void | Promise<void>;
  compact?: boolean;
};
export function MemoryChips({ items, onChange, compact }: MemoryChipsProps) {
  const { t } = useLimiLocale();
  const [draft, set] = useState<MemoryItem>();
  const [busy, pending] = useState(false);
  const [error, report] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const add = useRef<HTMLButtonElement>(null);
  const prefix = useId(),
    serial = useRef(0);
  const lock = useRef(false);
  const list = useRef<HTMLDivElement>(null);
  const [revealed, reveal] = useState<string>();
  useEffect(() => {
    if (draft) input.current?.focus();
  }, [draft?.id]);
  function showDelete(id?: string) {
    if (id != null) set(undefined);
    reveal(id);
    report('');
  }
  function close(index = items.findIndex((m) => m.id === draft?.id)) {
    set(undefined);
    showDelete();
    requestAnimationFrame(() => {
      const target = list.current?.querySelectorAll<HTMLButtonElement>('.limi-memory-edit')[index];
      (target ?? add.current)?.focus({ preventScroll: true });
    });
  }
  async function commit(next: MemoryItem[], index?: number) {
    if (lock.current) return;
    lock.current = true;
    pending(true);
    report('');
    try {
      await onChange(next);
      close(index);
    } catch {
      report(t('未保存，原有记忆已保留。请重试。'));
    } finally {
      pending(false);
      lock.current = false;
    }
  }
  return (
    <section className="limi-flow limi-memory squircle" data-compact={compact} aria-label={t('助手记忆')}>
      <header>
        <strong>{t('助手记忆')}</strong>
        <small>{items.length} {t('条')}</small>
      </header>
      <span hidden id={prefix}>
        {t('左滑、按左方向键或 Delete 展开删除操作，按 Esc 收起。')}
      </span>
      <div className="limi-memory-list" ref={list}>
        {items.map((m, i) => (
          <MemoryRow
            key={m.id}
            item={m}
            hint={prefix}
            open={revealed === m.id}
            busy={busy}
            onReveal={(open) => showDelete(open ? m.id : undefined)}
            onEdit={() => {
              showDelete();
              set(m);
            }}
            onDelete={() =>
              commit(
                items.filter((item) => item.id !== m.id),
                Math.min(i, items.length - 2),
              )
            }
          />
        ))}
      </div>
      {draft ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.text.trim() || busy) return;
            const entry = { ...draft, text: draft.text.trim() };
            let id: string;
            do {
              id = prefix + '-' + ++serial.current;
            } while (items.some((m) => m.id === id));
            commit(
              entry.id ? items.map((m) => (m.id === entry.id ? entry : m)) : [...items, { ...entry, id }],
            );
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && !busy) {
              e.stopPropagation();
              close();
            }
          }}
        >
          <Input
            ref={input}
            value={draft.text}
            disabled={busy}
            aria-label={t('记忆内容')}
            placeholder={t('例如，默认使用公制单位')}
            onChange={(e) => set({ ...draft, text: e.target.value })}
          />
          <Checkbox
            label={t('跨会话保留')}
            disabled={busy}
            checked={draft.scope === 'persistent'}
            onChange={(e) => set({ ...draft, scope: e.target.checked ? 'persistent' : 'session' })}
          />
          <footer>
            {draft.id && (
              <Button
                variant="ghost"
                className="limi-memory-remove"
                disabled={busy}
                onClick={() => {
                  showDelete(draft.id);
                  requestAnimationFrame(() =>
                    list.current?.querySelector<HTMLButtonElement>('.limi-memory-delete:enabled')?.focus(),
                  );
                }}
              >
                {t('删除')}
              </Button>
            )}
            <Button variant="ghost" onClick={() => close()} disabled={busy}>
              {t('取消')}
            </Button>
            <Button type="submit" loading={busy} disabled={!draft.text.trim()}>
              {t('保存')}
            </Button>
          </footer>
        </form>
      ) : (
        <Button
          ref={add}
          variant="soft"
          size="sm"
          disabled={busy}
          onClick={() => {
            showDelete();
            set({ id: '', text: '', scope: 'session', source: t('手动添加') });
          }}
        >
          <Icon name="plus" size={15} />
          {t('添加记忆')}
        </Button>
      )}
      {error && <small role="alert">{error}</small>}
    </section>
  );
}

export type QuotaBannerProps = {
  used: number;
  limit: number;
  resetAt?: number;
  onRefresh?: () => void;
  action?: ReactNode;
  compact?: boolean;
};
export function QuotaBanner({ used, limit, resetAt, onRefresh, action, compact }: QuotaBannerProps) {
  const { t } = useLimiLocale();
  const [now, tick] = useState<number>();
  const called = useRef<number | undefined>(undefined);
  const callback = useRef(onRefresh);
  useEffect(() => {
    callback.current = onRefresh;
  }, [onRefresh]);
  useEffect(() => {
    if (resetAt == null || !Number.isFinite(resetAt)) return;
    let timer: number;
    const update = () => {
      const time = Date.now();
      tick(time);
      if (time < resetAt) timer = window.setTimeout(update, Math.min(1000, resetAt - time));
      else if (called.current !== resetAt) {
        called.current = resetAt;
        callback.current?.();
      }
    };
    update();
    return () => window.clearTimeout(timer);
  }, [resetAt]);
  const valid = Number.isSafeInteger(limit) && limit >= 0 && Number.isSafeInteger(used) && used >= 0;
  const left = valid ? Math.max(0, limit - used) : 0;
  const seconds =
    now != null && resetAt != null && Number.isFinite(resetAt)
      ? Math.max(0, Math.ceil((resetAt - now) / 1000))
      : undefined;
  const clock =
    seconds == null
      ? ''
      : seconds === 0
        ? t(' · 等待额度更新')
        : ' · ' +
          [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
            .map((n) => String(n).padStart(2, '0'))
            .join(':') +
          t(' 后重置');
  return (
    <div className="limi-flow limi-quota squircle" data-compact={compact}>
      <div>
        <strong>{!valid ? t('额度未知') : left ? t('剩余 {0} 条消息', left) : t('消息额度已用完')}</strong>
        {!compact && valid && limit > 0 && (
          <div aria-hidden>
            <i style={{ width: Math.min(100, (100 * used) / limit) + '%' }} />
          </div>
        )}
        <small>
          {valid ? t('已用 {0} / {1}', used, limit) : ''}
          {clock}
        </small>
      </div>
      {action}
    </div>
  );
}

export type InsightCardProps = {
  label: string;
  value: ReactNode;
  change?: number;
  lowerIsBetter?: boolean;
  trend?: readonly number[];
  color?: string;
  note: ReactNode;
  comparison?: string;
  onDetails?: () => void;
  compact?: boolean;
};
export function InsightCard({
  label,
  value,
  change,
  lowerIsBetter,
  trend,
  color,
  note,
  comparison,
  onDetails,
  compact,
}: InsightCardProps) {
  const { t } = useLimiLocale();
  const n = change == null || !Number.isFinite(change) ? undefined : change;
  const magnitude = n == null ? 0 : Math.abs(n);
  const percent = magnitude < 0.01 ? '<0.01' : magnitude.toFixed(magnitude < 0.1 ? 2 : 1);
  return (
    <section aria-label={label} className="limi-flow limi-insight squircle" data-compact={compact}>
      <header>
        <span>{label}</span>
        {onDetails && (
          <Button size="sm" variant="ghost" aria-label={t('查看{0}明细', label)} onClick={onDetails}>
            <Icon name="arrow" size={16} animated />
          </Button>
        )}
      </header>
      <div>
        <strong>{value}</strong>
        {trend?.length ? (
          <span>
            <Sparkline label={label + t('趋势')} color={color} height={32} values={trend} />
          </span>
        ) : null}
      </div>
      <small>
        {n != null && (
          <b data-good={n === 0 ? undefined : lowerIsBetter ? n < 0 : n > 0}>
            {n === 0 ? t('持平') : (n > 0 ? '↑ ' : '↓ ') + percent + '%'}
          </b>
        )}{' '}
        {comparison}
      </small>
      <footer>
        <Icon name="compare" size={15} />
        <div>{note}</div>
      </footer>
    </section>
  );
}

export type SuggestionBannerProps = {
  title: string;
  description?: ReactNode;
  applied?: boolean;
  onApply: () => void;
  onDismiss: () => void;
  onUndo?: () => void;
  busy?: boolean;
  compact?: boolean;
};
export function SuggestionBanner({
  title,
  description,
  applied,
  onApply,
  onDismiss,
  onUndo,
  busy,
  compact,
}: SuggestionBannerProps) {
  const { t } = useLimiLocale();
  return (
    <aside className="limi-flow limi-hint squircle" data-compact={compact} aria-label={t('助手建议')}>
      <header>
        <Icon name={applied ? 'check' : 'note'} size={17} className="limi-hint-mark" />
        <strong role="status">
          {applied ? t('已采纳 · ') : ''}
          {title}
        </strong>
        <Button variant="ghost" size="sm" aria-label={t('忽略建议')} disabled={busy} onClick={onDismiss}>
          <Icon name="close" size={14} />
        </Button>
      </header>
      {description && <div>{description}</div>}
      {(!applied || onUndo) && (
        <Button
          loading={busy}
          size="sm"
          variant={applied ? 'soft' : 'primary'}
          onClick={applied ? onUndo : onApply}
        >
          {applied ? t('撤销') : t('采纳建议')}
        </Button>
      )}
    </aside>
  );
}
