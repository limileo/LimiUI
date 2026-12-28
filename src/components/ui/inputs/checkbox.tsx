'use client';

import { forwardRef, type ComponentPropsWithoutRef, type ReactNode, type Ref } from 'react';

export type CheckboxProps = Omit<ComponentPropsWithoutRef<'input'>, 'type'> & {
  label?: ReactNode;
  labelClassName?: string;
  checkboxClassName?: string;
};
export type SwitchProps = Omit<CheckboxProps, 'role' | 'checkboxClassName'>;

function Choice({ field, inputRef, toggle = false }: {
  field: CheckboxProps;
  inputRef: Ref<HTMLInputElement>;
  toggle?: boolean;
}) {
  const { label, className, labelClassName, checkboxClassName, style, role, ...native } = field;
  const Container = label == null ? 'span' : 'label';
  const wrapper = ['limi-check', toggle && 'limi-switch', className].filter(Boolean).join(' ');
  const mark = ['limi-check-mark', !toggle && 'limi-choice-mark', checkboxClassName].filter(Boolean).join(' ');
  return (
    <Container style={style} className={wrapper}>
      <input {...native} ref={inputRef} type="checkbox" role={toggle ? 'switch' : role} />
      <span aria-hidden="true" className={mark}>
        {!toggle && (
          <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path className="limi-check-tick" pathLength="1" d="M4.4 9.2 7.5 12.2 13.6 5.9" />
            <path className="limi-check-dash" d="M5 9H13" />
          </svg>
        )}
      </span>
      {label != null && <span className={labelClassName}>{label}</span>}
    </Container>
  );
}

export const Checkbox = /* @__PURE__ */ forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(props, ref) {
  return <Choice field={props} inputRef={ref} />;
});

export const Switch = /* @__PURE__ */ forwardRef<HTMLInputElement, SwitchProps>(function Switch(props, ref) {
  return <Choice field={props} inputRef={ref} toggle />;
});
