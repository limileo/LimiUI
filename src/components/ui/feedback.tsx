'use client';

import { useLimiLocale } from './locale';
import {
  cloneElement, useEffect, useId, useRef, useState,
  type ComponentPropsWithoutRef, type CSSProperties, type ReactElement, type ReactNode,
} from 'react';
import { Button } from './actions';
import { Illustration, type IllustrationName } from './illustration';

export type AvatarProps = Omit<ComponentPropsWithoutRef<'span'>, 'children'> & {
  name: string;
  src?: string;
  fallback?: ReactNode;
  size?: number;
};

export function Avatar({ name, src, fallback, size = 36, style, className = '', ...props }: AvatarProps) {
  const [failed, setFailed] = useState<string>();
  const initials = name.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join('').toUpperCase();
  return (
    <span role="img" aria-label={name} {...props} className={`limi-avatar ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.38, ...style }}>
      {src && src !== failed
        // 独立包不依赖站点图片优化或远程域名配置。
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={src} alt="" onError={() => setFailed(src)} />
        : fallback ?? (initials || '?')}
    </span>
  );
}

export type ProgressProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'> & {
  value: number;
  max?: number;
  label: string;
  showValue?: boolean;
};

export function Progress({ value, max = 100, label, showValue = true, className = '', ...props }: ProgressProps) {
  const limit = Number.isFinite(max) && max > 0 ? max : 100;
  const current = Number.isFinite(value) ? Math.max(0, Math.min(value, limit)) : 0;
  const percent = current / limit * 100;
  return (
    <div {...props} className={`limi-progress ${className}`}>
      <div className="limi-progress-label">
        <span>{label}</span>
        {showValue && <span aria-hidden>{Math.round(percent)}%</span>}
      </div>
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={limit}
        aria-valuenow={current} className="limi-progress-track">
        <div style={{ '--limi-progress': `${percent}%` } as CSSProperties} />
      </div>
    </div>
  );
}

export type SkeletonProps = Omit<ComponentPropsWithoutRef<'span'>, 'children'> & {
  width?: CSSProperties['width'];
  height?: CSSProperties['height'];
  circle?: boolean;
};

export function Skeleton({ width, height, circle = false, className = '', style, ...props }: SkeletonProps) {
  return (
    <span {...props} aria-hidden="true" className={`limi-skeleton ${circle ? 'limi-skeleton-circle' : 'squircle'} ${className}`}
      style={{ width, height, ...style }} />
  );
}

export type SpinnerProps = Omit<ComponentPropsWithoutRef<'span'>, 'children'> & {
  size?: number;
  label?: string;
};

export function Spinner({ size = 20, label: labelProp, className = '', style, ...props }: SpinnerProps) {
  const { t } = useLimiLocale();
  const label = labelProp ?? t('加载中');
  return (
    <span role="status" aria-label={label} {...props}
      className={`limi-spinner ${className}`} style={{ display: 'inline-block', width: size, height: size, ...style }} />
  );
}

export type EmptyProps = Omit<ComponentPropsWithoutRef<'div'>, 'title'> & {
  scene?: IllustrationName;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
  title?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
};

const emptyWidths = { sm: 98, md: 168, lg: 224 };

export function Empty({ scene, size = 'md', animated, icon, title, description, children, className = '', ...props }: EmptyProps) {
  const name = scene ?? 'inbox';
  const { t } = useLimiLocale();
  const preset = Illustration.scenes[name];
  // 保持原有仅传 title 的用法，避免给自定义内容附加无关的预设说明。
  const detail = description === undefined && (scene || title === undefined) ? t(preset.description) : description;
  const art = icon === undefined ? <Illustration name={name} size={emptyWidths[size]} animated={animated} /> : icon;
  return (
    <div {...props} data-size={size} className={`limi-empty ${className}`}>
      {art && <div className="limi-empty-icon">{art}</div>}
      {title !== null && <div className="limi-empty-title">{title ?? t(preset.title)}</div>}
      {detail && <div className="limi-empty-description">{detail}</div>}
      {children}
    </div>
  );
}

type MessageProps = {
  tone?: 'info' | 'success' | 'warning' | 'danger';
  onClose?: () => void;
  closeLabel?: string;
  children: ReactNode;
};

function Message({ tone = 'info', onClose, closeLabel: closeLabelProp, children }: MessageProps) {
  const { t } = useLimiLocale();
  const closeLabel = closeLabelProp ?? t('关闭');
  return (
    <>
      <svg aria-hidden width="18" height="18" viewBox="0 0 20 20" fill="none"
        stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="10" cy="10" r="8" />
        {tone === 'success' ? <path d="m6 10 2.7 2.6 5.3-5.3" /> :
          tone === 'info' ? <path d="M10 9v5m0-8v.25" /> : <path d="M10 6v5m0 3v-.25" />}
      </svg>
      <div className="limi-message-content">{children}</div>
      {onClose && (
        <button type="button" aria-label={closeLabel} onClick={onClose} className="limi-message-close squircle">
          <svg aria-hidden width="14" height="14" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="m3 3 10 10M3 13 13 3" />
          </svg>
        </button>
      )}
    </>
  );
}

export type AlertProps = Omit<ComponentPropsWithoutRef<'div'>, 'title'> &
  MessageProps & {
    title?: ReactNode;
    onRetry?: () => void;
    retryLabel?: string;
    retrying?: boolean;
    variant?: 'card' | 'inline';
  };

export function Alert({
  onRetry,
  retryLabel: retryLabelProp,
  retrying,
  variant,
  tone = 'info',
  title,
  children,
  onClose,
  closeLabel,
  className = '',
  ...props
}: AlertProps) {
  const { t } = useLimiLocale();
  const retryLabel = retryLabelProp ?? t('重试');
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      {...props}
      className={`limi-message limi-alert squircle ${className}`}
      data-tone={tone}
      data-variant={variant}
    >
      <Message tone={tone} onClose={onClose} closeLabel={closeLabel}>
        {title && <div className="limi-alert-title">{title}</div>}
        {onRetry ? (
          <div className="limi-alert-row">
            <div className="limi-alert-text">{children}</div>
            <Button className="limi-alert-retry" variant="ghost" size="sm" disabled={retrying} onClick={onRetry}>
              {retrying ? t('重试中') : retryLabel}
            </Button>
          </div>
        ) : children}
      </Message>
    </div>
  );
}

export type ToastProps = MessageProps & {
  open: boolean;
  onClose: () => void;
  duration?: number;
  className?: string;
};

function ToastBody({ open, duration = 3500, className = '', ...message }: ToastProps) {
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const close = useRef(message.onClose);
  useEffect(() => { close.current = message.onClose; }, [message.onClose]);

  useEffect(() => {
    if (!open) {
      setHover(false);
      setFocus(false);
      return;
    }
    if (duration <= 0 || hover || focus) return;
    const timer = window.setTimeout(() => close.current(), duration);
    return () => window.clearTimeout(timer);
  }, [open, duration, hover, focus]);

  return (
    <div className={`limi-message limi-toast squircle ${className}`} data-tone={message.tone}
      data-open={open}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
      onKeyDown={event => { if (event.key === 'Escape') message.onClose(); }}>
      <Message {...message} />
    </div>
  );
}

export function Toast({ open, ...message }: ToastProps) {
  const region = useRef<HTMLDivElement>(null);
  const [present, setPresent] = useState(open);

  useEffect(() => {
    const body = region.current?.firstElementChild;
    if (!(body instanceof HTMLElement)) return;
    body.inert = !open;
    if (open) {
      setPresent(true);
      return;
    }
    // 等待真实退出过渡。中途重开时复用节点，从当前位置折返。
    const transitions = body.getAnimations?.().filter(animation => 'transitionProperty' in animation);
    if (!transitions?.length) {
      setPresent(false);
      return;
    }
    let canceled = false;
    Promise.allSettled(transitions.map(animation => animation.finished)).then(() => {
      if (!canceled) setPresent(false);
    });
    return () => { canceled = true; };
  }, [open]);

  return (
    <div ref={region} role={message.tone === 'danger' ? 'alert' : 'status'} aria-atomic="true" className="limi-toast-region">
      {(open || present) && <ToastBody open={open} {...message} />}
    </div>
  );
}

export type TooltipProps = {
  content: ReactNode;
  children: ReactElement<{ 'aria-describedby'?: string }>;
  side?: 'top' | 'bottom';
};

export function Tooltip({ content, side = 'top', children }: TooltipProps) {
  const id = useId();
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const visible = hover || focus;

  useEffect(() => {
    if (!visible) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setHover(false);
        setFocus(false);
      }
    }
    document.addEventListener('keydown', dismiss);
    return () => document.removeEventListener('keydown', dismiss);
  }, [visible]);

  return (
    <span className="limi-tooltip-anchor" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}>
      {cloneElement(children, { 'aria-describedby': [children.props['aria-describedby'], id].filter(Boolean).join(' ') })}
      <span role="tooltip" id={id} className="limi-tooltip squircle" data-side={side} data-visible={visible}>
        {content}
      </span>
    </span>
  );
}
