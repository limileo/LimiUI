'use client';

import { useLimiLocale } from './locale';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { CodeBlock } from './ai-answer';
import { Disclosure } from './ai-disclosure';
import { SegmentedControl } from './actions';
import { Tabs } from './navigation';
import { Listbox, OptionBadge, type ListboxItem } from './listbox';

const useMeasure = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export type MessageListProps = {
  children: ReactNode;
  maxHeight?: CSSProperties['maxHeight'];
  /** 只限制居中消息列的宽度，滚动区域始终占满容器。 */
  contentMaxWidth?: CSSProperties['maxWidth'];
  label?: string;
  busy?: boolean;
  /** 切换会话或主动发送时改变此值，使列表回到末尾。 */
  followKey?: string | number;
  className?: string;
};

export function MessageList({
  children, maxHeight = 440, contentMaxWidth, label: labelProp, busy, followKey, className = '',
}: MessageListProps) {
  const { t } = useLimiLocale();
  const label = labelProp ?? t('对话记录');
  const log = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  const target = useRef(0);
  const [away, setAway] = useState(false);

  function follow() {
    const node = log.current;
    if (!node) return;
    target.current = node.scrollHeight - node.clientHeight;
    node.scrollTop = target.current;
    if (!following.current) setAway(false);
    following.current = true;
  }

  useMeasure(follow, [followKey]);
  useMeasure(() => {
    const node = log.current!;
    if (typeof ResizeObserver === 'undefined') return;
    // 流式换行、图片加载和折叠面板都会改变高度，向上阅读时保持原位置。
    const observer = new ResizeObserver(() => {
      if (following.current || node.scrollHeight <= node.clientHeight + node.scrollTop + 2) follow();
    });
    observer.observe(node);
    observer.observe(node.firstElementChild!);
    return () => observer.disconnect();
  }, []);
  useMeasure(() => {
    if (following.current && typeof ResizeObserver === 'undefined') follow();
  }, [children]);

  return (
    <div className={`limi-message-list ${className}`}>
      <div ref={log} role="log" tabIndex={0} aria-label={label} aria-busy={busy} style={{ maxHeight }}
        onScroll={event => {
          const node = event.currentTarget;
          // scroll 可能在下一帧才送达，此时展开动画已改变高度。上次写入的位置仍表示自动跟随。
          if (following.current && Math.abs(node.scrollTop - target.current) < 1) return;
          following.current = node.scrollHeight - node.scrollTop - node.clientHeight <= 2;
          if (following.current) target.current = node.scrollTop;
          setAway(!following.current);
        }}>
        <div style={{ maxWidth: contentMaxWidth }}>{children}</div>
      </div>
      <button type="button" className="limi-chat-control" aria-label={t('跳到最新消息')}
        aria-hidden={!away} tabIndex={away ? 0 : -1} onClick={() => {
          log.current?.focus({ preventScroll: true });
          follow();
        }}>
        <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5"
          strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden>
          <path d="M8 2v11m-5-5 5 5 5-5" />
        </svg>
      </button>
    </div>
  );
}

export type ModelOption = Pick<ListboxItem, 'badge' | 'badgeTone'> & {
  id: string;
  name: string;
  description?: string;
  icon?: ReactNode;
  disabled?: boolean;
};

export type ModelPickerProps = {
  variant?: 'list' | 'segmented';
  items: readonly ModelOption[];
  value: string;
  onChange: (id: string) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
};

export function ModelPicker({
  variant,
  items,
  value,
  onChange,
  label: labelProp,
  disabled,
  className = '',
}: ModelPickerProps) {
  const { t } = useLimiLocale();
  const label = labelProp ?? t('选择模型');
  if (variant === 'segmented')
    return (
      <SegmentedControl
        label={label}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={className}
        options={items.map((item) => ({
          value: item.id,
          disabled: item.disabled,
          label: (
            <>
              {item.icon}
              {item.name}
              <OptionBadge badge={item.badge} badgeTone={item.badgeTone} />
            </>
          ),
        }))}
      />
    );
  const selected = items.find((item) => item.id === value);
  return (
    <div className={`limi-model-picker ${className}`}>
      <Listbox
        items={items}
        value={value}
        onChange={onChange}
        label={label}
        trigger={{
          className: 'limi-chat-control',
          disabled,
          'aria-label': `${label} ${selected?.name ?? ''}`.trim(),
          title: `${label} · ${selected?.name ?? t('未选择')}`,
          children: (
            <>
              {selected?.icon}
              <span key={selected?.id}>{selected?.name ?? label}</span>
            </>
          ),
        }}
      />
    </div>
  );
}

export type ContextUsageProps = {
  inputTokens?: number;
  outputTokens?: number;
  estimatedCost?: string;
  used: number;
  limit: number;
  label?: string;
  compact?: boolean;
  className?: string;
};

export function ContextUsage({
  inputTokens,
  outputTokens,
  estimatedCost,
  used,
  limit,
  label: labelProp,
  compact,
  className = '',
}: ContextUsageProps) {
  const { t } = useLimiLocale();
  const label = labelProp ?? t('上下文用量');
  const count = Math.max(0, Math.floor(used));
  const known = Number.isFinite(count) && Number.isFinite(limit) && limit >= 1;
  const max = Math.floor(limit);
  const ratio = known ? Math.min(1, count / max) : 0;
  const percent = Math.floor(ratio * 100) + '%';
  const text = known ? `${count.toLocaleString('en-US')} / ${max.toLocaleString('en-US')} tokens` : t('用量未知');
  const meter = (
    <span
      className={`limi-context-usage ${className}`}
      role={known ? 'meter' : 'img'}
      aria-label={label}
      aria-valuemin={known ? 0 : undefined}
      aria-valuemax={known ? max : undefined}
      aria-valuenow={known ? Math.min(count, max) : undefined}
      aria-valuetext={known ? text : undefined}
      data-full={ratio === 1}
      title={label + ' · ' + text}
    >
      <svg viewBox="0 0 20 20" width="18" height="18" strokeWidth="2.25" fill="none" aria-hidden>
        <circle cx="10" cy="10" r="8" stroke="var(--limi-soft-hover)" />
        <circle
          cx="10"
          cy="10"
          r="8"
          stroke="currentColor"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 - ratio * 100}
          transform="rotate(-90 10 10)"
        />
      </svg>
      {compact && known ? percent : text}
    </span>
  );
  const input = inputTokens != null && inputTokens >= 0 && Number.isFinite(inputTokens);
  const output = outputTokens != null && outputTokens >= 0 && Number.isFinite(outputTokens);
  if (!input && !output && !estimatedCost) return meter;
  return (
    <div className="limi-usage-detail">
      <Disclosure heading={meter} buttonLabel={`${label} · ${text}`}>
        {input && <span>{t('输入')} {inputTokens.toLocaleString('en-US')} tokens</span>}
        {output && <span>{t('输出')} {outputTokens.toLocaleString('en-US')} tokens</span>}
        {estimatedCost && <span>{t('预估费用')} {estimatedCost}</span>}
      </Disclosure>
    </div>
  );
}

export type MessageQuoteProps = {
  text: string;
  label?: string;
  onJump?: () => void;
  onRemove?: () => void;
  className?: string;
};

export function MessageQuote({ text, label: labelProp, onJump, onRemove, className = '' }: MessageQuoteProps) {
  const { t } = useLimiLocale();
  const label = labelProp ?? t('引用消息');
  const content = <><strong>{label}</strong><span dir="auto">{text}</span></>;
  return (
    <div className={`limi-message-quote ${className}`}>
      {onJump ? <button type="button" className="limi-chat-control" onClick={onJump} title={t('回到原消息')}>{content}</button>
        : <div>{content}</div>}
      {onRemove && <button className="limi-chat-control" type="button" aria-label={t('取消引用')} onClick={onRemove}>
        <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor"
          strokeWidth="1.4" fill="none" strokeLinecap="round" aria-hidden><path d="m3 3 8 8M3 11l-8-8" /></svg>
      </button>}
    </div>
  );
}

export type ArtifactProps = {
  title: string;
  code: string;
  language?: string;
  preview?: ReactNode;
  onDownload?: () => void;
  className?: string;
};

/** 仅展示应用提供的预览。代码作为文本传给 CodeBlock。 */
export function Artifact({ title, code, language, preview, onDownload, className = '' }: ArtifactProps) {
  const { t } = useLimiLocale();
  const source = <CodeBlock code={code} language={language} />;
  return (
    <div className={`limi-artifact ${className}`} role="group" aria-label={title}>
      <div className="limi-artifact-head">
        <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.3"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="1.75" y="2.5" width="14.5" height="13" rx="2.5" /><path d="M2 6.5h14M7 7v8" />
        </svg>
        <span>{title}</span>
        {onDownload && <button className="limi-chat-control" type="button" onClick={onDownload} aria-label={t('下载 {0}', title)}>
          <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.4"
            fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M8 2v8m-3-3 3 3 3-3M2 11v2h12v-2" /></svg>
        </button>}
      </div>
      {preview == null ? source : <Tabs label={title + t(' 视图')} items={[
        { value: 'preview', label: t('预览'), content: preview },
        { value: 'source', label: t('源码'), content: source },
      ]} />}
    </div>
  );
}
