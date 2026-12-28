'use client';

import { useLimiLocale } from '../locale';
import {
  forwardRef, useCallback, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState,
  type ComponentPropsWithoutRef, type KeyboardEvent,
} from 'react';
import { Icon } from '../icons';
import { usePopupPosition } from '../listbox';
import { calendar, dateAt, dayLabel, localDay, parseDay, shiftDays, shiftMonths, weekdays, type View } from './calendar';

const useMeasure = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export type DatePickerProps = Pick<ComponentPropsWithoutRef<'button'>,
  'id' | 'className' | 'style' | 'disabled' | 'name' | 'form' | 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid'
> & {
  /** 日期统一使用 YYYY-MM-DD，空字符串表示未选择。 */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  min?: string;
  max?: string;
  placeholder?: string;
  required?: boolean;
};

type Panel = { cursor: Date; today: Date; view: View };

export const DatePicker = /* @__PURE__ */ forwardRef<HTMLButtonElement, DatePickerProps>(function DatePicker({
  value, defaultValue = '', onChange, min, max, placeholder: placeholderProp,
  name, form, required, disabled, className = '', style, ...triggerProps
}, ref) {
  const { locale, t } = useLimiLocale();
  const english = locale === 'en-US';
  const placeholder = placeholderProp ?? t('选择日期');
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const focusCell = useRef(false);
  useImperativeHandle(ref, () => trigger.current!, []);

  const [local, setLocal] = useState(defaultValue);
  const [panel, setPanel] = useState<Panel>();
  const [expanded, setExpanded] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const first = parseDay(min) ?? dateAt(1, 0, 1);
  const last = parseDay(max) ?? dateAt(9999, 11, 31);
  const inactive = disabled || first > last;
  const open = expanded && !inactive;
  const candidate = parseDay(value ?? local);
  const selected = candidate && candidate >= first && candidate <= last ? candidate : undefined;
  const iso = selected?.toISOString().slice(0, 10) ?? '';
  const clamp = (day: Date) => day < first ? first : day > last ? last : day;

  const dismiss = useCallback(() => setExpanded(false), []);
  usePopupPosition(open, trigger, popup, dismiss);
  useMeasure(() => {
    if (!open || !focusCell.current) return;
    focusCell.current = false;
    popup.current?.querySelector<HTMLButtonElement>('[role="grid"] button[tabindex="0"]')?.focus();
  }, [open, panel]);

  useEffect(() => {
    if (inactive) dismiss();
    if (iso || !required || inactive) setInvalid(false);
  }, [iso, required, inactive, dismiss]);

  useEffect(() => {
    const owner = trigger.current?.form;
    if (!owner) return;
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented) return;
        setLocal(defaultValue);
        setInvalid(false);
        dismiss();
      });
    }
    owner.addEventListener('reset', reset);
    return () => owner.removeEventListener('reset', reset);
  }, [form, defaultValue, dismiss]);

  function show() {
    const today = localDay();
    focusCell.current = true;
    setPanel({ today, cursor: selected ?? clamp(today), view: 'day' });
    setExpanded(true);
  }

  function cancel() {
    dismiss();
    trigger.current?.focus({ preventScroll: true });
  }

  function choose(day?: Date) {
    const next = day?.toISOString().slice(0, 10) ?? '';
    cancel();
    if (next === iso) return;
    if (value === undefined) setLocal(next);
    onChange?.(next);
  }

  function renderCalendar({ cursor: current, view, today }: Panel) {
    const cursor = clamp(current);
    const { title, columns, cells, unit, page, period, move } = calendar(cursor, view, english);
    const days = view === 'day';
    const previous = days ? t('上个月') : view === 'month' ? t('上一年') : t('上一组年份');
    const nextLabel = days ? t('下个月') : view === 'month' ? t('下一年') : t('下一组年份');
    const tomorrow = shiftDays(today, 1);
    function go(day: Date, nextView = view, focus = true) {
      focusCell.current = focus;
      setPanel({ today, cursor: clamp(day), view: nextView });
    }
    function navigate(event: KeyboardEvent) {
      const { key, shiftKey } = event;
      const col = cells.findIndex(cell => unit(cell.date) === unit(cursor)) % columns;
      const back = key === 'PageUp' ? -1 : 1;
      let next: Date;
      switch (key) {
        case 'ArrowLeft': next = move(-1); break;
        case 'ArrowRight': next = move(1); break;
        case 'ArrowUp': next = move(-columns); break;
        case 'ArrowDown': next = move(columns); break;
        case 'Home': next = move(-col); break;
        case 'End': next = move(columns - 1 - col); break;
        case 'PageUp':
        case 'PageDown': next = days && shiftKey ? shiftMonths(cursor, back * 12) : page(back); break;
        default: return;
      }
      event.preventDefault();
      event.stopPropagation();
      go(next);
    }
    return <>
      <div className="limi-date-head" aria-live="polite">
        {view === 'year' ? <strong>{title}</strong> :
          <button type="button" className="limi-interactive" aria-label={title + (days ? t('，选择月份') : t('，选择年份'))}
            onClick={() => go(cursor, days ? 'month' : 'year')}>
            {title}<Icon name="down" size={15} animated />
          </button>}
        {[-1, 1].map(dir => {
          const next = clamp(page(dir));
          // 翻到边界后，按钮会禁用，将焦点交回日期网格以便继续使用方向键和 Esc。
          const atEdge = period(next) === period(dir < 0 ? first : last);
          return <button key={dir} className="limi-interactive" type="button" aria-label={dir < 0 ? previous : nextLabel}
            disabled={period(next) === period(cursor)} onClick={event => {
              // WebKit may leave focus on the outgoing grid when the month changes.
              if (!atEdge) event.currentTarget.focus({ preventScroll: true });
              go(next, view, atEdge);
            }}>
            <Icon name="right" size={17} animated />
          </button>;
        })}
      </div>
      <div role="grid" aria-label={title} data-view={view} key={title} onKeyDown={navigate}>
        {days && <div role="row" className="limi-date-week">
          {weekdays.map((day, i) => {
            const name = english ? ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][i] : '星期' + day;
            return <span key={day} role="columnheader" aria-label={name}>{english ? name.slice(0, 2) : day}</span>;
          })}
        </div>}
        {Array.from({ length: cells.length / columns }, (_, row) =>
          <div role="row" key={row}>
            {cells.slice(row * columns, (row + 1) * columns).map(({ date, label, adjacent }) => {
              const n = unit(date);
              if (date.getUTCFullYear() < 1 || date.getUTCFullYear() > 9999) return <div key={n} role="gridcell" />;
              const outside = n < unit(first) || n > unit(last);
              return <div key={n} role="gridcell" aria-selected={!!selected && unit(selected) === n}>
                <button type="button" className="limi-interactive" tabIndex={n === unit(cursor) ? 0 : -1}
                  disabled={outside} data-adjacent={adjacent || undefined}
                  aria-current={days && +date === +today ? 'date' : undefined}
                  aria-label={days ? dayLabel(date, english) : undefined}
                  onClick={() => days ? choose(date) : go(date, view === 'year' ? 'month' : 'day')}>
                  {label}
                </button>
              </div>;
            })}
          </div>)}
      </div>
      <div className="limi-date-foot">
        <button type="button" className="limi-interactive" disabled={today < first || today > last} onClick={() => choose(today)}>{t('今天')}</button>
        <button type="button" className="limi-interactive" disabled={tomorrow < first || tomorrow > last} onClick={() => choose(tomorrow)}>{t('明天')}</button>
        <button type="button" className="limi-interactive" disabled={!selected} onClick={() => choose()}>{t('清空')}</button>
      </div>
    </>;
  }

  const text = selected ? dayLabel(selected, english) : placeholder;
  const label = triggerProps['aria-label'];
  const labelledBy = triggerProps['aria-labelledby'];
  return <div className={`limi-select-root ${className}`} style={style} onKeyDown={event => {
    if (open && event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      cancel();
    }
  }}>
    <button {...triggerProps} ref={trigger} form={form} type="button" className="filter-control limi-select-trigger limi-date-trigger"
      aria-haspopup="dialog" aria-controls={id} aria-expanded={open} disabled={inactive}
      aria-invalid={invalid || triggerProps['aria-invalid']}
      aria-label={label && !labelledBy ? (text.toLowerCase().includes(label.toLowerCase()) ? text : label + ' ' + text) : undefined}
      aria-labelledby={labelledBy ? labelledBy + ' ' + id + '-value' : undefined}
      onClick={open ? dismiss : show}
      onKeyDown={event => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          show();
        }
      }}>
      <Icon name="calendar" size={17} animated />
      <span id={id + '-value'} data-empty={!selected}>{text}</span>
      <Icon name="down" size={16} className="limi-select-chevron" />
    </button>
    <div className="limi-listbox limi-date-panel" ref={popup} id={id} role="dialog" aria-label={t('选择日期')} aria-hidden={!open}>
      {panel && renderCalendar(panel)}
    </div>
    {/* hidden 不参与必填校验。必填时保留裁剪的文本字段，焦点交回可见按钮。 */}
    <input type={required ? 'text' : 'hidden'} className="limi-select-field" name={name} form={form} value={iso} required={required} disabled={inactive}
      autoComplete="off" inputMode="none" tabIndex={-1} aria-hidden onChange={() => {}}
      onFocus={() => trigger.current?.focus()} onInvalid={() => setInvalid(true)} />
  </div>;
});
