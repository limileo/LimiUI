'use client';

import { useLimiLocale } from './locale';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Assistant, Scene, Signal, ink, type SceneProps } from './illustrations/parts';
import { FileIcon } from './icons';
import { formatSize } from './file-types';

const paths = {
  arrow: 'M5 19 18.5 5.5M7 5.5h11.5V17',
  previous: 'm14.5 6-6 6 6 6',
  next: 'm9.5 6 6 6-6 6',
  copy: 'M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM15.5 4.5A2 2 0 0 0 13.6 3H5a2 2 0 0 0-2 2v8.6a2 2 0 0 0 1.5 1.9',
  check: 'm4 12 5 5L20 6',
  retry: 'M3.5 4.5v5h5M3.9 9.1a8.5 8.5 0 1 1 .3 6.5',
  edit: 'm4 15 12-12a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-6 1 1-6Zm10-10 5 5',
  up: 'M6.5 10H3v10h3.5V10Zm0 0c3.5-2.5 4.5-5 5-7 3.5 0 3.5 2.5 2.5 6h5a2.3 2.3 0 0 1 2.2 3l-2 6.3a2.5 2.5 0 0 1-2.4 1.7H6.5',
  remove: 'm6 6 12 12M6 18 18 6',
};

type Glyph = keyof typeof paths | 'down';

function Icon({ name }: { name: Glyph }) {
  const copy = name === 'copy' || name === 'check';
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={copy ? 'limi-icon-pair' : undefined}>
      {copy ? <>
        <path data-visible={name === 'copy'} d={paths.copy} />
        <path data-visible={name === 'check'} d={paths.check} />
      </> : name === 'down' ? <path d={paths.up} transform="rotate(180 12 12)" /> : <path d={paths[name]} />}
    </svg>
  );
}

type ActionProps = {
  icon: Glyph;
  label: string;
  onClick: () => void;
  pressed?: boolean;
  disabled?: boolean;
};

function Action({ icon, label, onClick, pressed, disabled }: ActionProps) {
  return (
    <button type="button" className="limi-ai-action" title={label} aria-label={label}
      onClick={onClick} aria-pressed={pressed} disabled={disabled}>
      <Icon name={icon} />
    </button>
  );
}

export type WelcomeProps = {
  title: string;
  heading?: 'h1' | 'h2' | 'h3';
  description?: ReactNode;
  icon?: ReactNode;
  children?: ReactNode;
  className?: string;
};

function Greeting({ id }: SceneProps) {
  return (
    <>
      <Signal d="M24 76l-11 1m15-14-15-8m23-4-6-10" />
      <Assistant id={id} x={103} y={78} angle={-8} scale={1.08} motion="tilt" />
      <g transform="rotate(9 178 37)">
        <g data-part="reply">
          <path d="M145 37c0-18 13-27 35-27 21 0 34 10 34 26s-13 26-34 26q-7 0-12-1l-14 8 2-13Q145 50 145 37Z"
            fill={ink} stroke="var(--limi-art-reflection, #fff)" strokeWidth="2.6" />
          <g stroke="#fff" strokeWidth="3.7" transform="skewX(-9) translate(6 0)">
            <path d="M161 26v21m14-21v21m-16-10 18-3m7 1v11m12-21-1 14" />
            <path d="M184 27.5v.3m10.5 18v.3" strokeWidth="4.8" />
          </g>
        </g>
      </g>
    </>
  );
}

function WelcomeMark() {
  return (
    <svg className="limi-illustration limi-welcome-mark" aria-hidden="true" focusable="false"
      data-animated="true" viewBox="0 0 224 160" width="126" height="90"
      stroke={ink} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Scene name="welcome" drawing={Greeting} />
    </svg>
  );
}

export function Welcome({
  title, heading: Heading = 'h2', description, icon = <WelcomeMark />, children, className = '',
}: WelcomeProps) {
  return (
    <section aria-label={title} className={`limi-welcome ${className}`}>
      {icon}
      <div className="limi-welcome-copy">
        <Heading>{title}</Heading>
        {description != null && <div className="limi-welcome-description">{description}</div>}
      </div>
      {children}
    </section>
  );
}

export type SuggestionProps = {
  items: readonly string[];
  onSelect: (value: string) => void;
  className?: string;
};

export function Suggestion({ items, onSelect, className = '' }: SuggestionProps) {
  const { t } = useLimiLocale();
  if (!items.length) return null;
  return (
    <div role="group" aria-label={t('建议追问')} className={`limi-suggestion ${className}`}>
      {items.map((item, index) => (
        <button type="button" key={`${item}-${index}`} onClick={() => onSelect(item)}>
          <span>{item}</span>
          <Icon name="arrow" />
        </button>
      ))}
    </div>
  );
}

export type MessageActionsProps = {
  text: string;
  onRetry?: () => void;
  onEdit?: () => void;
  children?: ReactNode;
  className?: string;
};

function CopyAction({ text }: { text: string }) {
  const { t } = useLimiLocale();
  const [result, setResult] = useState<{ text: string; message: string; visible: boolean } | null>(null);
  const request = useRef(0);
  const visible = result?.text === text && result.visible;
  useEffect(() => () => { request.current++; }, [text]);
  useEffect(() => {
    if (!result?.visible) return;
    const timer = setTimeout(() => setResult({ ...result, text: '', visible: false }), 1800);
    return () => clearTimeout(timer);
  }, [result]);

  async function copy() {
    const id = ++request.current;
    let message;
    try {
      await navigator.clipboard.writeText(text);
      message = t('已复制');
    } catch {
      message = t('复制失败');
    }
    if (id === request.current) setResult({ text, message, visible: true });
  }

  return (
    <>
      <Action icon={visible && result.message === t('已复制') ? 'check' : 'copy'} label={t('复制')} onClick={copy} disabled={!text} />
      <span role="status" className="limi-copy-result" data-visible={visible} aria-hidden={!visible}>
        {result?.message}
      </span>
    </>
  );
}

export function MessageActions({ text, onRetry, onEdit, children, className = '' }: MessageActionsProps) {
  const { t } = useLimiLocale();
  return (
    <div role="group" aria-label={t('消息操作')} className={`limi-message-actions ${className}`}>
      <CopyAction text={text} />
      {onRetry && <Action icon="retry" label={t('重新生成')} onClick={onRetry} />}
      {onEdit && <Action icon="edit" label={t('编辑')} onClick={onEdit} />}
      {children}
    </div>
  );
}

type Vote = 'up' | 'down' | null;

export type FeedbackProps = {
  value?: Vote;
  defaultValue?: Vote;
  onChange?: (value: Vote) => void;
  disabled?: boolean;
  className?: string;
};

export function Feedback({ value, defaultValue = null, onChange, disabled, className = '' }: FeedbackProps) {
  const { t } = useLimiLocale();
  const [local, setLocal] = useState(defaultValue);
  const current = value === undefined ? local : value;
  function select(vote: Vote) {
    const next = vote === current ? null : vote;
    if (value === undefined) setLocal(next);
    onChange?.(next);
  }

  return (
    <div role="group" aria-label={t('评价回答')} className={`limi-feedback ${className}`}>
      <Action icon="up" label={t('有帮助')} pressed={current === 'up'} disabled={disabled} onClick={() => select('up')} />
      <Action icon="down" label={t('没有帮助')} pressed={current === 'down'} disabled={disabled} onClick={() => select('down')} />
    </div>
  );
}

export type MessageBranchProps = {
  current: number;
  total: number;
  onChange: (current: number) => void;
  className?: string;
};

export function MessageBranch({ current, total, onChange, className = '' }: MessageBranchProps) {
  const { t } = useLimiLocale();
  const count = Number.isFinite(total) ? Math.max(0, Math.trunc(total)) : 0;
  const page = Math.min(count, Number.isFinite(current) ? Math.max(1, Math.trunc(current)) : 1);
  return (
    <div role="group" aria-label={t('回答版本')} className={`limi-message-branch ${className}`}>
      <Action icon="previous" label={t('上一版')} disabled={page <= 1} onClick={() => onChange(page - 1)} />
      <span aria-live="polite" aria-atomic="true">{page} / {count}</span>
      <Action icon="next" label={t('下一版')} disabled={page >= count} onClick={() => onChange(page + 1)} />
    </div>
  );
}

export type FileCardProps = {
  name: string;
  mimeType?: string;
  size?: number;
  status?: 'waiting' | 'ready' | 'uploading' | 'error';
  progress?: number;
  onOpen?: () => void;
  onRetry?: () => void;
  onRemove?: () => void;
  className?: string;
};

export function FileCard({
  name, mimeType, size, status = 'ready', progress, onOpen, onRetry, onRemove, className = '',
}: FileCardProps) {
  const { t } = useLimiLocale();
  const percent = progress != null && Number.isFinite(progress)
    ? Math.round(Math.max(0, Math.min(100, progress))) : undefined;
  const details = status === 'waiting' ? t('等待处理')
    : status === 'error' ? t('上传失败')
    : status === 'uploading' ? t('上传中{0}', percent == null ? '' : ` · ${percent}%`)
      : size != null && Number.isFinite(size) && size >= 0 ? formatSize(size) : null;
  const file = (
    <>
      <FileIcon fileName={name} mimeType={mimeType} size={24} animated={status === 'ready' && !!onOpen} />
      <span className="limi-file-info">
        <span title={name}>{name}</span>{' '}
        {details && <small>{details}</small>}
      </span>
    </>
  );

  return (
    <div role="group" aria-label={name} data-status={status} className={`limi-file-card ${className}`}>
      {status === 'ready' && onOpen ? (
        <button type="button" className="limi-file-main" aria-label={[t('打开 {0}', name), details].filter(Boolean).join(' ')} onClick={onOpen}>
          {file}
        </button>
      ) : <div className="limi-file-main">{file}</div>}
      {status === 'error' && onRetry && <Action icon="retry" label={t('重新上传 {0}', name)} onClick={onRetry} />}
      {onRemove && <Action icon="remove" label={t('移除 {0}', name)} onClick={onRemove} />}
      {status === 'uploading' && (
        <div className="limi-file-progress" role="progressbar" aria-label={t('上传 {0}', name)} aria-valuenow={percent}>
          {percent != null && <span style={{ transform: `scaleX(${percent / 100})` }} />}
        </div>
      )}
    </div>
  );
}
