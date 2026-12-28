'use client';

import { useLimiLocale } from './locale';
import { useId, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { useSlidingIndicator } from './indicator';

type NavProps = Omit<ComponentPropsWithoutRef<'nav'>, 'children' | 'onChange' | 'onSelect'>;

export type BreadcrumbProps = NavProps & {
  items: readonly { label: ReactNode; href?: string }[];
  separator?: ReactNode;
  /** 没有 href 的上级节点可通过回调切换本地视图。 */
  onSelect?: (index: number) => void;
};

export function Breadcrumb({ items, separator = '/', onSelect, className = '', ...props }: BreadcrumbProps) {
  const { t } = useLimiLocale();
  return (
    <nav aria-label={t('面包屑')} {...props} className={`limi-breadcrumb ${className}`}>
      <ol>
        {items.map(({ label, href }, index) => (
          <li key={index}>
            {index > 0 && <span aria-hidden className="limi-crumb-divider">{separator}</span>}
            {index === items.length - 1 ? <span aria-current="page">{label}</span>
              : href ? <a href={href}>{label}</a>
              : onSelect ? <button type="button" onClick={() => onSelect(index)}>{label}</button>
              : <span>{label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

type PanelItem = { value: string; label: ReactNode; content: ReactNode; disabled?: boolean };

export type TabsProps = {
  label: string;
  items: readonly PanelItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  className?: string;
};

export function Tabs({ label, items, value, defaultValue, onChange, className = '' }: TabsProps) {
  const id = useId();
  const group = useSlidingIndicator();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const [local, setLocal] = useState(defaultValue);
  const enabled = items.map((_, i) => i).filter(i => !items[i].disabled);
  const active = enabled.find(i => items[i].value === (value ?? local)) ?? enabled[0];

  function select(index: number) {
    if (index === active) return;
    const next = items[index].value;
    if (value === undefined) setLocal(next);
    onChange?.(next);
  }

  return (
    <div className={`limi-tabs ${className}`}>
      <div ref={group} role="tablist" aria-label={label}>
        {items.map((item, index) => (
          <button key={item.value} role="tab" type="button" disabled={item.disabled}
            ref={node => { buttons.current[index] = node; }}
            id={`${id}-tab-${index}`} aria-controls={`${id}-panel-${index}`}
            aria-selected={index === active} tabIndex={index === active ? 0 : -1}
            onClick={() => select(index)}
            onKeyDown={event => {
              const pos = enabled.indexOf(index);
              const last = enabled.length - 1;
              let next: number;
              switch (event.key) {
                case 'Home': next = 0; break;
                case 'End': next = last; break;
                case 'ArrowLeft': next = pos === 0 ? last : pos - 1; break;
                case 'ArrowRight': next = pos === last ? 0 : pos + 1; break;
                default: return;
              }
              event.preventDefault();
              buttons.current[enabled[next]]?.focus();
              select(enabled[next]);
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item, index) => (
        <div role="tabpanel" key={item.value} id={`${id}-panel-${index}`} aria-labelledby={`${id}-tab-${index}`}
          tabIndex={0} hidden={index !== active}>
          {item.content}
        </div>
      ))}
    </div>
  );
}

export type PaginationProps = NavProps & {
  count: number;
  page: number;
  onChange: (page: number) => void;
  disabled?: boolean;
  previousLabel?: string;
  nextLabel?: string;
};

// 页数再多也只显示五个位置，保留首页和尾页的快速入口。
function pageNumbers(count: number, page: number) {
  if (count <= 5) return Array.from({ length: count }, (_, index) => index + 1);
  if (page <= 3) return [1, 2, 3, null, count];
  if (page >= count - 2) return [1, null, count - 2, count - 1, count];
  return [1, null, page, null, count];
}

export function Pagination({
  count, page, onChange, disabled, previousLabel: previousLabelProp, nextLabel: nextLabelProp, className = '', ...props
}: PaginationProps) {
  const { t } = useLimiLocale();
  const previousLabel = previousLabelProp ?? t('上一页');
  const nextLabel = nextLabelProp ?? t('下一页');
  const group = useSlidingIndicator<HTMLElement>();
  if (!Number.isSafeInteger(count) || count < 1) return null;
  const current = Number.isSafeInteger(page) ? Math.min(count, Math.max(page, 1)) : 1;
  return (
    <nav aria-label={t('分页')} {...props} ref={group} className={`limi-pagination ${className}`}>
      <button type="button" aria-label={previousLabel} disabled={disabled || current <= 1} onClick={() => onChange(current - 1)}>
        <Chevron direction="left" />
      </button>
      {pageNumbers(count, current).map((number, index) => number === null
        ? <span key={`gap-${index}`} aria-hidden>…</span>
        : <button key={number} type="button" aria-current={current === number ? 'page' : undefined}
            disabled={disabled} onClick={() => { if (number !== current) onChange(number); }}>
            {number}
          </button>
      )}
      <button type="button" aria-label={nextLabel} disabled={disabled || current >= count} onClick={() => onChange(current + 1)}>
        <Chevron direction="right" />
      </button>
    </nav>
  );
}

function Chevron({ direction }: { direction: 'left' | 'right' | 'down' }) {
  const paths = { left: 'm10 4-4 4 4 4', right: 'm6 4 4 4-4 4', down: 'm4 6 4 4 4-4' };
  return (
    <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[direction]} />
    </svg>
  );
}

export type AccordionProps = {
  items: readonly PanelItem[];
  /** null 表示全部收起。 */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
  className?: string;
};

export function Accordion({ items, value, defaultValue, onChange, className = '' }: AccordionProps) {
  const id = useId();
  const [local, setLocal] = useState(defaultValue);
  const active = value === undefined ? local : value;
  return (
    <div className={`limi-accordion ${className}`}>
      {items.map((item, index) => {
        const expanded = active === item.value;
        return (
          <div key={item.value}>
            <h3>
              <button type="button" disabled={item.disabled} aria-expanded={expanded}
                id={`${id}-heading-${index}`} aria-controls={`${id}-region-${index}`}
                onClick={() => {
                  const next = expanded ? null : item.value;
                  if (value === undefined) setLocal(next);
                  onChange?.(next);
                }}>
                {item.label}
                <Chevron direction="down" />
              </button>
            </h3>
            <div role="region" id={`${id}-region-${index}`} aria-labelledby={`${id}-heading-${index}`}
              aria-hidden={!expanded} ref={node => { if (node) node.inert = !expanded; }}>
              <div>{item.content}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export type SeparatorProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'> & {
  orientation?: 'horizontal' | 'vertical';
  decorative?: boolean;
};

export function Separator({ orientation = 'horizontal', decorative = false, className = '', ...props }: SeparatorProps) {
  return (
    <div {...props} className={`limi-separator limi-separator-${orientation} ${className}`}
      role={decorative ? 'none' : 'separator'} aria-orientation={decorative ? undefined : orientation} />
  );
}

export type StepsProps = Omit<ComponentPropsWithoutRef<'ol'>, 'children' | 'onChange'> & {
  items: readonly ReactNode[];
  /** 从 0 开始，等于步骤数时表示全部完成。 */
  current: number;
  details?: readonly ReactNode[];
  onChange?: (index: number) => void;
};

export function Steps({ items, details, current, onChange, className = '', ...props }: StepsProps) {
  const { t } = useLimiLocale();
  return (
    <ol aria-label={t('步骤')} {...props} className={`limi-steps ${className}`}>
      {items.map((item, index) => {
        const done = index < current;
        const content = (
          <>
            <span className="limi-step-marker" aria-hidden>
              <span>{index + 1}</span>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor"
                strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path pathLength="1" d="m3 8 3 3 7-7" />
              </svg>
            </span>
            {details?.[index]!=null?<span>{item}<small className="limi-step-detail">{details[index]}</small></span>:item}
          </>
        );
        return (
          <li key={index} data-done={done} aria-current={index === current ? 'step' : undefined}>
            {onChange ? (
              <button type="button" onClick={() => { if (index !== current) onChange(index); }}>{content}</button>
            ) : <span>{content}</span>}
          </li>
        );
      })}
    </ol>
  );
}
