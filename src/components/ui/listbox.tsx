'use client';

import {
  useCallback, useEffect, useId, useLayoutEffect, useRef, useState,
  type ComponentPropsWithoutRef, type ReactNode, type RefObject,
} from 'react';
import { Badge, type BadgeProps } from './surfaces';

const useMeasure = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export type ListboxItem = {
  badge?: string;
  badgeTone?: BadgeProps['tone'];
  id: string;
  name: string;
  lang?: string;
  disabled?: boolean;
  hidden?: boolean;
  group?: { label: string };
  description?: string;
  icon?: ReactNode;
};

export function OptionBadge({ badge, badgeTone }: Pick<ListboxItem, 'badge' | 'badgeTone'>) {
  if (!badge) return null;
  // 兼容已有的「推荐」文案，其他语言可显式指定语义色。
  const tone = badgeTone ?? (badge === '推荐' ? 'recommended' : 'neutral');
  return <Badge className="limi-model-tag" tone={tone}>{badge}</Badge>;
}

type PopupPlacement = 'start' | 'above' | 'above-start';

type ListboxProps = {
  placement?: PopupPlacement;
  items: readonly ListboxItem[];
  value: string;
  onChange: (id: string) => void;
  trigger: ComponentPropsWithoutRef<'button'>;
  triggerRef?: RefObject<HTMLButtonElement | null>;
  label?: string;
};

/** 弹层保留在主题容器里，使用顶层显示以避开滚动区和弹窗的裁剪。 */
export function usePopupPosition(
  open: boolean, anchor: RefObject<HTMLButtonElement | null>, menu: RefObject<HTMLDivElement | null>,
  dismiss: () => void, placement: PopupPlacement = 'start'
) {
  useMeasure(() => {
    if (!open) return;
    const button = anchor.current!;
    const list = menu.current!;
    if (typeof list.showPopover === 'function') {
      list.setAttribute('popover', 'manual');
      list.showPopover();
    }

    function place() {
      const rect = button.getBoundingClientRect();
      if (!rect.width || rect.bottom <= 0 || rect.top >= window.innerHeight) {
        dismiss();
        return;
      }
      const edge = 8;
      const gap = 6;
      const below = window.innerHeight - rect.bottom - edge - gap;
      const above = rect.top - edge - gap;
      list.style.setProperty('--limi-trigger-width', rect.width + 'px');
      const flip = placement !== 'start' ? above >= list.scrollHeight || above > below
        : below < list.scrollHeight && above > below;
      list.style.maxHeight = `min(var(--limi-popup-max-height, 20rem), ${Math.max(0, flip ? above : below)}px)`;
      const start = placement === 'above' ? rect.left + (rect.width - list.offsetWidth) / 2
        : getComputedStyle(button).direction === 'rtl' ? rect.right - list.offsetWidth : rect.left;
      list.style.left = Math.max(edge, Math.min(start, window.innerWidth - list.offsetWidth - edge)) + 'px';
      list.style.top = (flip ? rect.top - list.offsetHeight - gap : rect.bottom + gap) + 'px';
      list.dataset.side = flip ? 'top' : 'bottom';
    }
    function outside(event: Event) {
      const target = event.target as Node;
      if (!button.contains(target) && !list.contains(target)) dismiss();
    }

    place();
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(place);
    resize?.observe(button);
    resize?.observe(list);
    window.addEventListener('resize', place);
    document.addEventListener('scroll', place, true);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      resize?.disconnect();
      window.removeEventListener('resize', place);
      document.removeEventListener('scroll', place, true);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      if (list.isConnected && list.hasAttribute('popover')) list.hidePopover();
    };
  }, [open, anchor, menu, dismiss, placement]);
}

/** 通用选择器和模型选择器共用焦点、键盘导航与选项样式。 */
export function Listbox({ items, value, onChange, trigger, triggerRef, label, placement }: ListboxProps) {
  const id = useId();
  const fallback = useRef<HTMLButtonElement>(null);
  const anchor = triggerRef ?? fallback;
  const menu = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const search = useRef({ text: '', time: 0 });
  const pointing = useRef(false);
  const options = items.filter(item => !item.disabled && !item.hidden);
  const current = options.find(item => item.id === value) ?? options[0];
  const active = options.find(item => item.id === cursor) ?? current;
  const disabled = trigger.disabled || !options.length;
  const open = !disabled && cursor !== null;
  const optionId = (index: number) => id + '-' + index;

  const dismiss = useCallback(() => setCursor(null), []);
  usePopupPosition(open, anchor, menu, dismiss, placement);
  useMeasure(() => {
    if (disabled) setCursor(null);
    if (!open) {
      search.current.text = '';
      pointing.current = false;
    } else if (!pointing.current) {
      menu.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
    }
  }, [open, active?.id, disabled]);

  function choose(item: ListboxItem) {
    if (item.disabled || disabled) return;
    setCursor(null);
    anchor.current?.focus({ preventScroll: true });
    if (item.id !== value) onChange(item.id);
  }

  function option(item: ListboxItem, index: number) {
    if (item.hidden) return null;
    return (
      <div key={item.id} id={optionId(index)} role="option" aria-selected={item.id === value} lang={item.lang}
        aria-disabled={item.disabled} data-active={active === item}
        onClick={event => { event.preventDefault(); choose(item); }}
        onPointerMove={event => {
          if (!open || event.pointerType !== 'mouse') return;
          pointing.current = true;
          setCursor(item.disabled ? current.id : item.id);
        }}>
        {item.icon}
        <span>
          {item.name}
          <OptionBadge badge={item.badge} badgeTone={item.badgeTone} />
          {item.description && <small>{item.description}</small>}
        </span>
        <svg className="limi-option-check" width="16" height="16" viewBox="0 0 16 16" stroke="currentColor"
          strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden>
          <path pathLength="1" d="m3 8 3 3 7-7" />
        </svg>
      </div>
    );
  }

  const rows: ReactNode[] = [];
  for (let i = 0; i < items.length;) {
    const { group } = items[i];
    if (!group) {
      rows.push(option(items[i], i));
      i++;
      continue;
    }
    const start = i;
    const children = [];
    while (i < items.length && items[i].group === group) {
      if (!items[i].hidden) children.push(option(items[i], i));
      i++;
    }
    if (children.length) rows.push(
      <div key={'group-' + start} role="group" aria-label={group.label}>
        <div className="limi-option-label" aria-hidden>{group.label}</div>{children}
      </div>
    );
  }

  return (
    <>
      <button role="combobox" {...trigger} ref={anchor} type="button" id={trigger.id ?? id + '-trigger'}
        aria-haspopup="listbox"
        aria-controls={id} aria-expanded={open} disabled={disabled}
        aria-activedescendant={open ? optionId(items.indexOf(active)) : undefined}
        onClick={event => {
          // WebKit doesn't focus a button on pointer activation. Keep keyboard navigation on the combobox.
          event.currentTarget.focus({ preventScroll: true });
          setCursor(open ? null : current.id);
        }}
        onKeyDown={event => {
          if (event.nativeEvent.isComposing) return;
          pointing.current = false;
          const key = event.key;
          if (key === 'Tab') { setCursor(null); return; }
          if (key === 'Escape' && open) {
            event.preventDefault();
            event.stopPropagation();
            setCursor(null);
          } else if (key === 'Enter' || key === ' ') {
            event.preventDefault();
            if (!event.repeat) { if (open) choose(active); else setCursor(current.id); }
          } else if (key === 'Home' || key === 'End') {
            event.preventDefault();
            setCursor(options[key === 'Home' ? 0 : options.length - 1].id);
          } else if (key === 'ArrowDown' || key === 'ArrowUp') {
            event.preventDefault();
            const step = key === 'ArrowDown' ? 1 : -1;
            setCursor(open ? options[(options.indexOf(active) + step + options.length) % options.length].id : current.id);
          } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
            const char = key.toLocaleLowerCase();
            const last = search.current;
            const text = event.timeStamp - last.time < 600 && last.text !== char ? last.text + char : char;
            search.current = { text, time: event.timeStamp };
            const start = options.indexOf(active) + (text.length === 1 ? 1 : 0);
            const match = options.slice(start).concat(options.slice(0, start))
              .find(item => item.name.toLocaleLowerCase().startsWith(text));
            if (match) setCursor(match.id);
          }
        }}>
        {trigger.children}
        <svg className="limi-select-chevron" width="16" height="16" viewBox="0 0 16 16" stroke="currentColor"
          strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="m4 6 4 4 4-4" />
        </svg>
      </button>
      <div className="limi-listbox" id={id} ref={menu} role="listbox" aria-label={label}
        aria-labelledby={label ? undefined : trigger.id ?? id + '-trigger'} aria-hidden={!open}
        onMouseDown={event => event.preventDefault()}
        onPointerLeave={() => { if (open && pointing.current) setCursor(current.id); }}>
        {rows}
      </div>
    </>
  );
}
