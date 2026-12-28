import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { useSlidingIndicator } from './indicator';

export type ControlSize = 'sm' | 'md' | 'lg' | 'hero';
export type ButtonStyle = {
  variant?: 'primary' | 'secondary' | 'soft' | 'ghost' | 'danger';
  /** 默认继承所在 Toolbar 的高度，单独放置时为 md。 */
  size?: ControlSize;
  className?: string;
};

/** 让 <a> 和路由框架的 Link 沿用按钮外观，保留原有链接语义。 */
export function buttonClassName({ variant = 'primary', size, className }: ButtonStyle = {}) {
  return ['limi-button', `limi-button-${variant}`, size && `limi-size-${size}`, className].filter(Boolean).join(' ');
}

export type ButtonProps = ComponentPropsWithoutRef<'button'> & ButtonStyle & {
  loading?: boolean;
};

export const Button = /* @__PURE__ */ forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, className, loading, type = 'button', disabled, children, ...props }, ref
) {
  return (
    <button
      {...props}
      ref={ref}
      type={type}
      className={buttonClassName({ variant, size, className })}
      disabled={disabled || loading}
      aria-busy={loading || props['aria-busy']}
    >
      {loading !== undefined && <span aria-hidden className="limi-button-loader" data-visible={loading}>
        <span className="limi-spinner" />
      </span>}
      {children}
    </button>
  );
});

export type ToolbarProps = ComponentPropsWithoutRef<'div'> & { size?: ControlSize };

export function Toolbar({ size = 'md', className = '', ...props }: ToolbarProps) {
  return <div {...props} className={`limi-toolbar limi-size-${size} ${className}`} />;
}

export type SegmentedControlProps<T extends string> = {
  label: string;
  value: T;
  options: readonly { value: T; label: ReactNode; disabled?: boolean }[];
  onChange: (value: T) => void;
  className?: string;
  disabled?: boolean;
};

export function SegmentedControl<T extends string>({
  label, value, options, onChange, className = '', disabled,
}: SegmentedControlProps<T>) {
  const group = useSlidingIndicator();
  return (
    <div ref={group} role="group" aria-label={label} className={`filter-segments limi-segments ${className}`}>
      {options.map((option) => (
        <button
          type="button"
          key={option.value}
          disabled={disabled || option.disabled}
          className="filter-segment"
          aria-pressed={value === option.value}
          onClick={() => { if (value !== option.value) onChange(option.value); }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
