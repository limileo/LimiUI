'use client';

import { forwardRef, useEffect, useRef, useState, type ComponentPropsWithoutRef, type CSSProperties, type ReactNode } from 'react';

type InputEvents = Pick<ComponentPropsWithoutRef<'input'>, 'onChange' | 'onInput'>;

export type SliderProps = Omit<ComponentPropsWithoutRef<'span'>, 'children' | 'defaultValue' | 'onChange' | 'onInput' | 'role'> &
  InputEvents & {
    min?: number;
    max?: number;
    step?: number | 'any';
    value?: number;
    defaultValue?: number;
    onValueChange?: (value: number) => void;
    formatValue?: (value: number) => string;
    showTooltip?: boolean;
    /** 轨道填充内的装饰，与轨道一起裁切，不参与交互或读屏。 */
    fillContent?: ReactNode;
    variant?: 'default' | 'timeline' | 'steps';
    disabled?: boolean;
    readOnly?: boolean;
    name?: string;
    form?: string;
  };

type Drag = { id: number; left: number; width: number; offset: number; rtl: boolean };

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/** 步长相对于下限计算，避免 0.1 + 0.2 之类的尾差出现在读数和表单中。 */
function snap(value: number, min: number, max: number, step: number | 'any') {
  const bounded = clamp(value, min, max);
  if (step === 'any' || min === max) return bounded;
  const last = Math.floor(Number(((max - min) / step).toPrecision(14)));
  const index = Math.min(last, Math.round(Number(((bounded - min) / step).toPrecision(14))));
  return clamp(Number((min + index * step).toPrecision(14)), min, max);
}

export const Slider = /* @__PURE__ */ forwardRef<HTMLSpanElement, SliderProps>(function Slider({
  min = 0, max = 100, step = 1, value, defaultValue, name, form, variant = 'default',
  disabled, readOnly, className = '', style, tabIndex, formatValue, showTooltip = true, onValueChange, onChange, onInput,
  fillContent, onPointerDown, onPointerMove, onLostPointerCapture, onKeyDown, onBlur, ...props
}, ref) {
  const low = Number.isFinite(min) ? min : 0;
  const high = Math.max(low, Number.isFinite(max) ? max : 100);
  const interval = step === 'any' || (Number.isFinite(step) && step > 0) ? step : 1;
  const fallback = low + (high - low) / 2;
  const [local, setLocal] = useState(defaultValue ?? fallback);
  const raw = value ?? local;
  const current = snap(Number.isFinite(raw) ? raw : fallback, low, high, interval);
  const ratio = high === low ? 0 : (current - low) / (high - low);
  const steps = variant === 'steps' && interval !== 'any' ? (high - low) / interval : 0;
  const marks = steps > 0 && steps <= 20 && Number.isInteger(steps) ? steps + 1 : 0;
  const label = formatValue?.(current) ?? String(Number(current.toFixed(6)));
  const track = useRef<HTMLSpanElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const drag = useRef<Drag | null>(null);
  const locked = disabled || readOnly || low === high;

  useEffect(() => {
    const owner = field.current?.form;
    if (!owner || value !== undefined) return;
    function reset(event: Event) {
      queueMicrotask(() => { if (!event.defaultPrevented) setLocal(defaultValue ?? fallback); });
    }
    owner.addEventListener('reset', reset);
    return () => owner.removeEventListener('reset', reset);
  }, [defaultValue, fallback, form, value]);

  function update(candidate: number) {
    const next = snap(candidate, low, high, interval);
    if (locked || next === current || field.current?.matches(':disabled')) return;
    if (value === undefined) setLocal(next);
    // 数字字段仅负责表单提交及旧版 React 事件，滑条的绘制、命中和键盘操作都在外层。
    const input = field.current;
    if (input && (onChange || onInput || input.form)) {
      input.valueAsNumber = next;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    onValueChange?.(next);
  }

  function move(clientX: number, pointer: Drag, follow = false) {
    const fraction = clamp((clientX - pointer.left - pointer.offset) / pointer.width, 0, 1);
    const position = pointer.rtl ? 1 - fraction : fraction;
    // 分档滑块拖动时跟手，读数始终取最近档位。松手后回到该档位的中心。
    if (follow && variant === 'steps' && !locked) {
      track.current?.style.setProperty('--limi-drag-position', position * 100 + '%');
    }
    update(low + (high - low) * position);
  }

  return (
    <span {...props} ref={ref} role="slider" className={`limi-slider ${className}`}
      data-variant={variant} tabIndex={disabled ? -1 : tabIndex ?? 0}
      aria-valuemin={low} aria-valuemax={high} aria-valuenow={current}
      aria-valuetext={props['aria-valuetext'] ?? (formatValue ? label : undefined)}
      aria-disabled={disabled || low === high || undefined} aria-readonly={readOnly}
      style={{ ...style, '--limi-slider-position': `${ratio * 100}%` } as CSSProperties}
      onPointerDown={event => {
        onPointerDown?.(event);
        const root = event.currentTarget;
        if (event.defaultPrevented || locked || !event.isPrimary || event.button !== 0 ||
            field.current?.matches(':disabled') || !track.current) return;
        const { left, width } = track.current.getBoundingClientRect();
        if (!width) return;
        const rtl = getComputedStyle(root).direction === 'rtl';
        // 吸附还没结束就重新抓取时，从屏幕上看到的位置接管，避免跳到目标档。
        const grip = variant === 'steps' ? thumb.current?.getBoundingClientRect() : null;
        const center = grip ? grip.left + grip.width / 2 : left + width * (rtl ? 1 - ratio : ratio);
        const distance = event.clientX - center;
        const grabbed = Math.abs(distance) <= (grip ? grip.width / 2 : 9);
        const offset = grabbed ? distance : 0;
        drag.current = { id: event.pointerId, left, width, rtl, offset };
        root.setPointerCapture(event.pointerId);
        // 显式聚焦后浏览器可能仍匹配 :focus-visible。松手后保留焦点，等键盘接手再显示焦点环。
        root.dataset.pointerFocus = 'true';
        root.dataset.dragging = 'true';
        root.focus({ preventScroll: true });
        if (grip && grabbed) {
          const fraction = clamp((center - left) / width, 0, 1);
          track.current.style.setProperty('--limi-drag-position', (rtl ? 1 - fraction : fraction) * 100 + '%');
          root.dataset.following = 'true';
        } else if (!offset) move(event.clientX, drag.current);
      }}
      onPointerMove={event => {
        onPointerMove?.(event);
        if (!event.defaultPrevented && drag.current?.id === event.pointerId) {
          if (variant === 'steps') event.currentTarget.dataset.following = 'true';
          move(event.clientX, drag.current, true);
        }
      }}
      onLostPointerCapture={event => {
        if (drag.current?.id === event.pointerId) {
          drag.current = null;
          track.current?.style.removeProperty('--limi-drag-position');
          delete event.currentTarget.dataset.dragging;
          delete event.currentTarget.dataset.following;
        }
        onLostPointerCapture?.(event);
      }}
      onBlur={event => {
        delete event.currentTarget.dataset.pointerFocus;
        onBlur?.(event);
      }}
      onKeyDown={event => {
        onKeyDown?.(event);
        if (event.defaultPrevented || locked || event.altKey || event.metaKey || event.ctrlKey) return;
        const unit = interval === 'any' ? (high - low) / 100 : interval;
        const page = Math.max(unit, (high - low) / 10);
        const right = getComputedStyle(event.currentTarget).direction === 'rtl' ? -unit : unit;
        const keys: Record<string, number> = {
          ArrowRight: current + right, ArrowLeft: current - right, ArrowUp: current + unit,
          ArrowDown: current - unit, PageUp: current + page, PageDown: current - page,
          Home: low, End: high,
        };
        if (!Object.hasOwn(keys, event.key)) return;
        event.preventDefault();
        delete event.currentTarget.dataset.pointerFocus;
        update(keys[event.key]);
      }}>
      <span ref={track} aria-hidden="true" className="limi-slider-track">
        {Array.from({ length: marks }, (_, index) => (
          <span key={index} className="limi-slider-mark" style={{ insetInlineStart: index / steps * 100 + '%' }}/>
        ))}
        <span className="limi-slider-fill">{fillContent}</span>
        {variant === 'timeline' && <span className="limi-slider-ticks" />}
        <span className="limi-slider-thumb" ref={thumb} />
        {showTooltip && <span className="limi-slider-tip">{label}</span>}
      </span>
      <input ref={field} type="number" hidden readOnly name={name} form={form} disabled={disabled}
        min={low} max={high} step={interval} value={current} onInput={onInput} onChange={onChange} />
    </span>
  );
});
