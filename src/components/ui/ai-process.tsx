'use client';

import { useLimiLocale } from './locale';
import { useEffect, useId, useLayoutEffect, useState, type ReactNode } from 'react';
import { Button } from './actions';
import { Disclosure, type DisclosureProps } from './ai-disclosure';

export type AIStatus = 'pending' | 'running' | 'success' | 'error' | 'stopped';

const statusText = {
  pending: '等待中', running: '进行中', success: '已完成', error: '失败', stopped: '已停止',
} as const;
const thinkingText = {
  pending: '等待中', running: '思考中', success: '已完成思考', error: '思考失败', stopped: '已停止',
} as const satisfies Record<AIStatus, string>;

function StatusMark({ status }: { status: AIStatus }) {
  return (
    <svg aria-hidden className="limi-ai-mark" width="20" height="20" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {status === 'running' && (
        <g className="limi-ai-spark" fill="currentColor" stroke="none">
          <path d="M11 2.6Q12 .4 13 2.6C14.45 8.1 15.9 9.55 21.4 11Q23.6 12 21.4 13C15.9 14.45 14.45 15.9 13 21.4Q12 23.6 11 21.4C9.55 15.9 8.1 14.45 2.6 13Q.4 12 2.6 11C8.1 9.55 9.55 8.1 11 2.6Z" />
          {[0, 90, 180, 270].map(angle => (
            <g key={angle} transform={`rotate(${angle} 12 12)`}>
              <circle cx="6.6" cy="6.6" r="3" />
            </g>
          ))}
        </g>
      )}
      {status === 'pending' && <circle cx="12" cy="12" r="7" strokeDasharray="1.5 3.4" />}
      {status === 'success' && (
        <>
          <circle cx="12" cy="12" r="10" stroke="none" fill="currentColor" />
          <path d="m7.6 12.1 3 3 5.8-6.2" stroke="var(--limi-on-highlight)" />
        </>
      )}
      {status === 'error' && <><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5M12 16h.01" /></>}
      {status === 'stopped' && (
        <><circle cx="12" cy="12" r="9" /><rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" stroke="none" /></>
      )}
    </svg>
  );
}

const useClockEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const tenthMs = 100;
type ThinkingTime = { start: number } | { seconds: number };

function formatSeconds(seconds: number) {
  // 整秒也保留小数位，业务传入的更高精度不截断。
  return Number.isInteger(seconds) ? seconds.toFixed(1) : String(seconds);
}

function TimeReadout({ digits, ticking = false }: { digits: string; ticking?: boolean }) {
  const { t } = useLimiLocale();
  // 预留 000.0 的位置。空位不写入文字，进位时原有数字和小数点仍用同一格。
  const cells = digits.padStart(5);
  return (
    <span className="limi-ai-note limi-ai-timer" role={ticking ? 'timer' : undefined}
      aria-live={ticking ? 'off' : undefined} aria-label={ticking ? t('{0} 秒', digits) : undefined}>
      <span className="limi-ai-time-value" dir="ltr">
        {Array.from(cells, (digit, position) => (
          <span key={position} className={digit === '.' ? 'limi-ai-time-point' : undefined}>{digit.trim()}</span>
        ))}
      </span> {t('秒')}
    </span>
  );
}

function useThinkingTime(status: AIStatus, automatic: boolean) {
  const [time, setTime] = useState<ThinkingTime>();
  useClockEffect(() => {
    if (!automatic || status === 'pending') {
      setTime(undefined);
      return;
    }
    const now = performance.now();
    if (status === 'running') {
      setTime({ start: now });
    } else {
      setTime(last => last && 'start' in last ? { seconds: Math.round((now - last.start) / tenthMs) / 10 } : last);
    }
  }, [automatic, status]);
  return time;
}

// 只刷新读数，按起点对齐到下一个 100 ms 边界，避免累加计时误差。
function RunningTime({ start }: { start?: number }) {
  const [tenths, setTenths] = useState(0);
  useEffect(() => {
    if (start === undefined) return;
    let timer: number | undefined;
    const tick = () => {
      window.clearTimeout(timer);
      if (document.hidden) return;
      const elapsed = performance.now() - start;
      const ticks = Math.floor(elapsed / tenthMs);
      setTenths(ticks);
      timer = window.setTimeout(tick, Math.ceil((ticks + 1) * tenthMs - elapsed));
    };
    tick();
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [start]);

  return <TimeReadout digits={formatSeconds(tenths / 10)} ticking />;
}

export type ThinkingProps = DisclosureProps & {
  variant?: 'default' | 'dots' | 'bar';
  status?: AIStatus;
  label?: string;
  /** 外部提供的耗时（秒），优先于自动计时。 */
  duration?: number;
  /** 显示耗时，默认开启。 */
  showDuration?: boolean;
  /** 供用户查看的进度摘要。 */
  children?: ReactNode;
  className?: string;
};

export function Thinking({
  variant = 'default',
  status = 'running',
  label,
  duration,
  showDuration = true,
  children,
  className = '',
  ...props
}: ThinkingProps) {
  const { t } = useLimiLocale();
  const title = label ?? t(thinkingText[status]);
  const lightweight = variant !== 'default' && status === 'running' && children == null;
  const automatic = !lightweight && showDuration && duration === undefined;
  const time = useThinkingTime(status, automatic);
  if (lightweight)
    return (
      <span role="status" aria-label={title} className={'limi-wait ' + className} data-kind={variant}>
        <i />
        <i />
        <i />
      </span>
    );
  const value = duration ?? (time && 'seconds' in time ? time.seconds : undefined);
  const elapsed =
    showDuration && value != null && Number.isFinite(value) && value >= 0 ? formatSeconds(value) : undefined;
  return (
    <div className={`limi-ai limi-thinking ${className}`} data-status={status}>
      <Disclosure
        {...props}
        liveHeading
        buttonLabel={elapsed ? t('{0} {1} 秒', title, elapsed) : title}
        heading={
          <>
            <StatusMark status={status} />
            <span role="status" className="limi-ai-title">
              {title}
            </span>
            {automatic && status === 'running' ? (
              <RunningTime start={time && 'start' in time ? time.start : undefined} />
            ) : (
              elapsed && <TimeReadout digits={elapsed} />
            )}
          </>
        }
      >
        {children}
      </Disclosure>
    </div>
  );
}

export type ThoughtChainItem = {
  id: string;
  title: string;
  status: AIStatus;
  description?: ReactNode;
  content?: ReactNode;
  duration?: number;
  parallel?: readonly ThoughtChainItem[];
};

export type ThoughtChainProps = {
  items: readonly ThoughtChainItem[];
  label?: string;
  openIds?: readonly string[];
  defaultOpenIds?: readonly string[];
  onOpenChange?: (ids: string[]) => void;
  onRetry?: (id: string) => void;
  className?: string;
};

function Retry({ onClick, name }: { onClick: () => void; name: string }) {
  const { t } = useLimiLocale();
  return (
    <Button size="sm" variant="soft" className="limi-ai-retry" aria-label={t('重试 {0}', name)} onClick={onClick}>
      <svg
        aria-hidden
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2 2v4h4M2 6a6 6 0 1 1 .5 5" />
      </svg>
      {t('重试')}
    </Button>
  );
}

function StepHeading({ title, status, duration }: { title: string; status: AIStatus; duration?: number }) {
  const { t } = useLimiLocale();
  return (
    <>
      <StatusMark status={status} />
      <span className="limi-ai-title limi-ai-step">
        <span>{title}</span>
        <span role="status" className="limi-ai-note">
          {duration != null && duration >= 0 && Number.isFinite(duration) && formatSeconds(duration) + t(' 秒 · ')}
          {t(statusText[status])}
        </span>
      </span>
    </>
  );
}

export function ThoughtChain({
  items,
  label: labelProp,
  openIds,
  defaultOpenIds = [],
  onOpenChange,
  onRetry,
  className = '',
}: ThoughtChainProps) {
  const { t } = useLimiLocale();
  const label = labelProp ?? t('思考链路');
  const [localIds, setLocalIds] = useState(defaultOpenIds);
  const ids = openIds ?? localIds;
  return (
    <ol className={`limi-ai limi-thought-chain ${className}`} aria-label={label} role="list">
      {items.map(({ id, title, description, status, content, parallel, duration }) => (
        <li key={id} data-status={status}>
          <Disclosure
            heading={<StepHeading title={title} status={status} duration={duration} />}
            description={description}
            open={ids.includes(id)}
            onOpenChange={(expanded) => {
              const next = expanded ? [...ids, id] : ids.filter((key) => key !== id);
              if (openIds === undefined) setLocalIds(next);
              onOpenChange?.(next);
            }}
          >
            {(content != null || !!parallel?.length) && (
              <>
                {content}
                {!!parallel?.length && (
                  <ThoughtChain
                    items={parallel}
                    label={title + t(' · 并行任务')}
                    onRetry={onRetry}
                    openIds={ids}
                    onOpenChange={(next) => {
                      if (openIds === undefined) setLocalIds(next);
                      onOpenChange?.(next);
                    }}
                  />
                )}
              </>
            )}
          </Disclosure>
          {status === 'error' && !parallel?.some((p) => p.status === 'error') && onRetry && (
            <Retry name={title} onClick={() => onRetry(id)} />
          )}
        </li>
      ))}
    </ol>
  );
}

export type ToolCallProps = DisclosureProps & {
  variant?: 'default' | 'chip';
  duration?: number;
  name: string;
  status: AIStatus;
  input?: string;
  output?: string;
  onRetry?: () => void;
  className?: string;
};

export function ToolCall({
  name,
  status,
  variant,
  duration,
  input,
  output,
  onRetry,
  className = '',
  ...props
}: ToolCallProps) {
  const { t } = useLimiLocale();
  return (
    <div className={`limi-ai limi-tool-call ${className}`} data-status={status} data-variant={variant}>
      <Disclosure {...props} heading={<StepHeading title={name} status={status} duration={duration} />}>
        {(input != null || output != null) && (
          <dl>
            {input != null && (
              <>
                <dt>{t('输入')}</dt>
                <dd>
                  <pre>{input}</pre>
                </dd>
              </>
            )}
            {output != null && (
              <>
                <dt>{t('输出')}</dt>
                <dd>
                  <pre>{output}</pre>
                </dd>
              </>
            )}
          </dl>
        )}
      </Disclosure>
      {status === 'error' && onRetry && <Retry name={name} onClick={onRetry} />}
    </div>
  );
}

export type ToolApprovalProps = {
  title: string;
  description?: ReactNode;
  status?: 'pending' | 'approved' | 'rejected';
  onApprove: () => void;
  onReject: () => void;
  className?: string;
};

export function ToolApproval({ title, description, status, onApprove, onReject, className = '' }: ToolApprovalProps) {
  const { t } = useLimiLocale();
  const id = useId();
  const [decision, setDecision] = useState<NonNullable<ToolApprovalProps['status']>>('pending');
  const state = status ?? decision;
  function decide(approved: boolean) {
    if (status === undefined) setDecision(approved ? 'approved' : 'rejected');
    if (approved) onApprove();
    else onReject();
  }

  return (
    <div className={`limi-ai limi-tool-approval ${className}`} data-status={state}
      role="group" aria-labelledby={id}>
      <div className="limi-ai-head">
        <svg aria-hidden width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor"
          strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
          <path d="M10 1.8 17 5v4c0 4.5-3.6 7.6-7 9.2C6.6 16.6 3 13.5 3 9V5Z" />
          {state === 'approved' ? <path d="m7.2 9.6 2 2 3.6-4" /> :
            state === 'rejected' ? <path d="M7.8 7.5 12.2 12m0-4.5L7.8 12" /> : <path d="M10 6.6v3.5m0 2.5h.01" />}
        </svg>
        <span role="status">
          {{ pending: t('请求授权'), approved: t('已允许本次调用'), rejected: t('已拒绝本次调用') }[state]}
        </span>
      </div>
      <div id={id} className="limi-ai-title">{title}</div>
      {description != null && <div className="limi-ai-description">{description}</div>}
      {state === 'pending' && (
        <div className="limi-ai-decisions">
          <Button size="sm" variant="secondary" onClick={() => decide(false)}>{t('拒绝')}</Button>
          <Button size="sm" onClick={() => decide(true)}>{t('允许一次')}</Button>
        </div>
      )}
    </div>
  );
}
