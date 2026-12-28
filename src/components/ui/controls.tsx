'use client';

import { useLimiLocale } from './locale';
import { forwardRef, useId, useRef, useState, type ReactNode } from 'react';
import { Input, type InputProps } from './inputs/text';

export type RadioGroupProps<T extends string> = {
  label: string;
  name?: string;
  options: readonly { value: T; label: ReactNode; disabled?: boolean }[];
  value?: T;
  defaultValue?: T;
  onChange?: (value: T) => void;
  disabled?: boolean;
  required?: boolean;
  className?: string;
};

export function RadioGroup<T extends string>({ label, options, value, defaultValue, name, onChange,
  disabled, required, className = '' }: RadioGroupProps<T>) {
  const id = useId();
  return (
    <div className={`limi-radio-group ${className}`} role="radiogroup" aria-label={label}>
      {options.map(item => (
        <label className="limi-check" key={item.value}>
          <input type="radio" name={name ?? id} value={item.value} disabled={item.disabled || disabled}
            required={required} checked={value === undefined ? undefined : item.value === value}
            defaultChecked={value === undefined ? item.value === defaultValue : undefined}
            onChange={() => onChange?.(item.value)} />
          <span aria-hidden className="limi-choice-mark limi-radio-mark" />
          {item.label}
        </label>
      ))}
    </div>
  );
}

export type PasswordInputProps = Omit<InputProps, 'type'> & { showLabel?: string; hideLabel?: string };

export const PasswordInput = /* @__PURE__ */ forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput(
  { showLabel: showLabelProp, hideLabel: hideLabelProp, ...props }, ref
) {
  const { t } = useLimiLocale();
  const showLabel = showLabelProp ?? t('显示密码');
  const hideLabel = hideLabelProp ?? t('隐藏密码');
  const [show, setShow] = useState(false);
  return (
    <span className="limi-password">
      <Input {...props} ref={ref} type={show ? 'text' : 'password'} />
      <button type="button" disabled={props.disabled} aria-label={show ? hideLabel : showLabel}
        onClick={() => setShow(!show)}>
        <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round">
          <path d="M2 12q10-16 20 0-10 16-20 0Z" /><circle cx="12" cy="12" r="3" />
          <path className="limi-password-slash" data-visible={show} pathLength="1" d="M4 4l16 16" />
        </svg>
      </button>
    </span>
  );
});

export type TagInputProps = {
  label: string;
  name?: string;
  value: readonly string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  removeLabel?: (tag: string) => string;
};

export function TagInput({ label, name, value, onChange, disabled, placeholder, className = '',
  removeLabel: removeLabelProp }: TagInputProps) {
  const { t } = useLimiLocale();
  const removeLabel = removeLabelProp ?? ((tag: string) => t('移除 {0}', tag));
  const input = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState('');
  function remove(index: number) {
    onChange(value.filter((_, i) => i !== index));
    input.current?.focus();
  }
  return (
    <div className={`limi-tags ${className}`} onClick={e => { if (e.target === e.currentTarget) input.current?.focus(); }}>
      {value.map((tag, index) => (
        <span className="limi-badge" key={tag}>
          {name && <input type="hidden" name={name} value={tag} disabled={disabled} />}
          {tag}
          <button type="button" disabled={disabled} aria-label={removeLabel(tag)} onClick={() => remove(index)}>×</button>
        </span>
      ))}
      <input ref={input} type="text" aria-label={label} disabled={disabled} placeholder={placeholder}
        value={draft} onChange={event => setDraft(event.target.value)}
        onKeyDown={event => {
          if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
          if (event.key === 'Backspace' && !draft && value.length) {
            remove(value.length - 1);
          } else if (event.key === 'Enter' || event.key === ',' || event.key === '，') {
            event.preventDefault();
            const tag = draft.trim();
            if (tag && !value.includes(tag)) onChange([...value, tag]);
            setDraft('');
          }
        }} />
    </div>
  );
}
