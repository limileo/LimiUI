'use client';

import {
  Children, Fragment, forwardRef, isValidElement, useEffect, useImperativeHandle, useMemo, useRef, useState,
  type ComponentPropsWithoutRef, type ReactNode,
} from 'react';
import { Listbox, type ListboxItem } from '../listbox';

export type SelectProps = Omit<ComponentPropsWithoutRef<'select'>, 'multiple' | 'size'>;

type Option = ListboxItem & { value: string };

function optionsFrom(children: ReactNode) {
  const items: Option[] = [];
  function collect(nodes: ReactNode, group?: { label: string; disabled?: boolean; hidden?: boolean }) {
    Children.forEach(nodes, child => {
      if (!isValidElement<ComponentPropsWithoutRef<'option'>>(child)) return;
      const { children, label, value, disabled, hidden } = child.props;
      if (child.type === Fragment) return collect(children, group);
      if (child.type === 'optgroup') return collect(children, { label: label ?? '', disabled, hidden });
      if (child.type !== 'option') return;
      const text = Children.toArray(children).join('').trim().replace(/\s+/g, ' ');
      items.push({
        id: String(items.length), value: String(value ?? text), name: label || text, group,
        disabled: disabled || group?.disabled, hidden: hidden || group?.hidden,
      });
    });
  }
  collect(children);
  return items;
}

export const Select = /* @__PURE__ */ forwardRef<HTMLSelectElement, SelectProps>(function Select({
  className = '', style, id, children, value, defaultValue, disabled, required, onChange,
  autoFocus, tabIndex, title, dir, hidden, ...props
}, ref) {
  const field = useRef<HTMLSelectElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => field.current!, []);
  const items = useMemo(() => optionsFrom(children), [children]);
  const [local, setLocal] = useState(defaultValue);
  const selection = value ?? local;
  const selected = items.find(item => selection != null && item.value === String(selection))
    ?? items.find(item => !item.disabled);

  useEffect(() => {
    const select = field.current!;
    const form = select.form;
    if (!form) return;
    let frame = 0;
    function reset(event: Event) {
      // 点击重置时，事件回调中的微任务仍可能读到旧值，等浏览器完成默认行为再同步。
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (event.defaultPrevented) return;
        if (value == null) setLocal(select.value);
        else select.value = String(value);
      });
    }
    form.addEventListener('reset', reset);
    return () => {
      cancelAnimationFrame(frame);
      form.removeEventListener('reset', reset);
    };
  }, [props.form, value]);

  function choose(index: string) {
    const select = field.current!;
    if (select.selectedIndex === Number(index) || select.matches(':disabled')) return;
    select.selectedIndex = Number(index);
    select.dispatchEvent(new Event('input', { bubbles: true }));
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }

  return (
    <div className={`limi-select-root ${className}`} style={style} dir={dir} hidden={hidden}>
      <Listbox items={items} value={selected?.id ?? ''} onChange={choose} triggerRef={trigger}
        label={props['aria-label']} trigger={{
          id, className: 'filter-control limi-select-trigger', disabled, tabIndex, title, autoFocus,
          'aria-label': props['aria-label'], 'aria-labelledby': props['aria-labelledby'],
          'aria-describedby': props['aria-describedby'], 'aria-invalid': props['aria-invalid'],
          'aria-errormessage': props['aria-errormessage'], 'aria-required': required,
          children: <span key={selected?.id}>{selected?.name}</span>,
        }} />
      {/* 保留 HTML 表单验证、提交、重置和 change 事件，用户只操作上面的组合框。 */}
      <select {...props} ref={field} className="limi-select-field filter-control" aria-hidden tabIndex={-1}
        value={value} defaultValue={defaultValue} required={required} disabled={disabled}
        onFocus={() => trigger.current?.focus()}
        onChange={event => {
          if (value == null) setLocal(event.currentTarget.value);
          onChange?.(event);
        }}>
        {children}
      </select>
    </div>
  );
});
