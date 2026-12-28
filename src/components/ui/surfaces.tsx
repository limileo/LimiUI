'use client';

import { useLimiLocale } from './locale';
import { useEffect, useId, useLayoutEffect, useRef, type ComponentPropsWithoutRef, type HTMLAttributes, type ReactNode } from 'react';

export type CardProps = HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'section' | 'article';
  variant?: 'default' | 'muted' | 'outline' | 'panel' | 'promo';
};

export function Card({ as: Tag = 'div', variant = 'default', className = '', ...props }: CardProps) {
  return <Tag {...props} className={`limi-card limi-card-${variant} ${className}`} />;
}

export type BadgeProps = ComponentPropsWithoutRef<'span'> & {
  tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'recommended';
};

export function Badge({ tone = 'neutral', className = '', ...props }: BadgeProps) {
  return <span {...props} className={`limi-badge limi-badge-${tone} ${className}`} />;
}

export type MetricProps = ComponentPropsWithoutRef<'div'> & {
  label: ReactNode;
  value: ReactNode;
};

export function Metric({ label, value, className = '', ...props }: MetricProps) {
  return (
    <div {...props} className={`limi-metric ${className}`}>
      <div className="limi-metric-value">{value}</div>
      <div className="limi-metric-label">{label}</div>
    </div>
  );
}

export type TableProps = ComponentPropsWithoutRef<'table'> & { wrapperClassName?: string };

export function Table({ wrapperClassName = '', ...props }: TableProps) {
  return (
    <div className={`limi-table-wrap ${wrapperClassName}`}>
      <table {...props} />
    </div>
  );
}

export type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  closeLabel?: string;
  className?: string;
};

// 在卸载节点之前关闭，确保条件渲染的弹窗也能恢复焦点。
const useDialogEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** 原生模态层管理背景隔离、焦点循环和关闭时的焦点恢复。 */
export function Dialog({ open, onClose, title, description, children, closeLabel: closeLabelProp, className = '' }: DialogProps) {
  const { t } = useLimiLocale();
  const closeLabel = closeLabelProp ?? t('关闭');
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useDialogEffect(() => {
    const dialog = ref.current;
    return () => dialog?.close();
  }, []);

  useDialogEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
      return;
    }
    if (!dialog.open) return;

    // 退出期间保持原生模态层的焦点和滚动锁。只等待外壳过渡，忽略内容中的循环动画。
    const transitions = dialog.getAnimations?.().filter(animation =>
      'transitionProperty' in animation && (animation.transitionProperty === 'opacity' || animation.transitionProperty === 'transform')
    );
    if (!transitions?.length) {
      dialog.close();
      return;
    }
    let cancelled = false;
    void Promise.allSettled(transitions.map(animation => animation.finished)).then(() => {
      if (!cancelled) dialog.close();
    });
    // 退出还没完成就重新打开时，CSS 从当前位置折返。
    return () => { cancelled = true; };
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`limi-dialog ${className}`}
      data-state={open ? 'open' : 'closed'}
      aria-labelledby={id}
      aria-describedby={description ? `${id}-description` : undefined}
      onCancel={(event) => { event.preventDefault(); if (open) onClose(); }}
      onKeyDownCapture={event => {
        if (!open) { event.preventDefault(); event.stopPropagation(); }
      }}
      onClickCapture={event => {
        if (!open) { event.preventDefault(); event.stopPropagation(); }
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
        if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) onClose();
      }}
    >
      <div className="limi-dialog-body">
        <button type="button" onClick={onClose} className="limi-dialog-close" aria-label={closeLabel}>
          <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="m3 3 10 10M3 13 13 3" />
          </svg>
        </button>
        <h2 id={id}>{title}</h2>
        {description && <p id={`${id}-description`}>{description}</p>}
        {children}
      </div>
    </dialog>
  );
}
