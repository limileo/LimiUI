'use client';

import { forwardRef, useId, type ComponentPropsWithoutRef } from 'react';

type FieldState = { error?: boolean };
export type InputProps = ComponentPropsWithoutRef<'input'> & FieldState;
export type TextareaProps = ComponentPropsWithoutRef<'textarea'> & FieldState;
export type InputGroupProps = Omit<InputProps, 'error' | 'id'> & {
  label: string;
  error?: string;
  groupClassName?: string;
};

function fieldAttributes({ error, className, 'aria-invalid': invalid }: InputProps | TextareaProps, multiline = false) {
  return {
    className: ['filter-control', 'filter-field', multiline && 'filter-textarea', className].filter(Boolean).join(' '),
    'aria-invalid': error ? true : invalid,
  };
}

export const Input = /* @__PURE__ */ forwardRef<HTMLInputElement, InputProps>(function Input(props, ref) {
  const { error, type = 'text', ...rest } = props;
  return <input {...rest} type={type} ref={ref} {...fieldAttributes(props)} />;
});

export const Textarea = /* @__PURE__ */ forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(props, ref) {
  const { error, ...rest } = props;
  return <textarea {...rest} ref={ref} {...fieldAttributes(props, true)} />;
});

export const InputGroup = /* @__PURE__ */ forwardRef<HTMLInputElement, InputGroupProps>(function InputGroup(
  { groupClassName, label, error, 'aria-describedby': hint, ...field }, ref,
) {
  const inputId = useId();
  const alertId = error ? inputId + '-error' : undefined;
  const description = [hint, alertId].filter(Boolean).join(' ');
  return (
    <div className={groupClassName}>
      <label htmlFor={inputId} className="limi-field-label">{label}</label>
      <Input id={inputId} {...field} ref={ref} aria-describedby={description || undefined} error={!!error} />
      {alertId && <p id={alertId} role="alert" className="limi-field-error">{error}</p>}
    </div>
  );
});
