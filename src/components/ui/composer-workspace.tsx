'use client';

import { useLimiLocale } from './locale';
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ContextUsage } from './ai-workspace';
import { Icon } from './icons';
import { Switch } from './inputs/checkbox';
import { Listbox, usePopupPosition, type ListboxItem } from './listbox';

export type WorkspacePicker = {
  items: readonly Pick<ListboxItem, 'id' | 'name' | 'description' | 'icon' | 'disabled'>[];
  value: string;
  onChange: (id: string) => void;
  label?: string;
  disabled?: boolean;
};

export type WorkspaceOption = {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
};

export type ComposerWorkspaceProps = {
  children: ReactNode;
  device?: WorkspacePicker;
  project?: WorkspacePicker;
  options?: readonly WorkspaceOption[];
  context?: { used: number; limit: number };
  disabled?: boolean;
  className?: string;
};

function DeviceIcon() {
  return <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor"
    strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M2.7 13.7V5.4a1.9 1.9 0 0 1 1.9-1.9h10.8a1.9 1.9 0 0 1 1.9 1.9v8.3M1.2 13.7h17.6v1.2a1.6 1.6 0 0 1-1.6 1.6H2.8a1.6 1.6 0 0 1-1.6-1.6Z"/>
  </svg>;
}

function LocationPicker({ kind, picker, disabled }: {
  kind: 'device' | 'project';
  picker: WorkspacePicker;
  disabled?: boolean;
}) {
  const { t } = useLimiLocale();
  const device = kind === 'device';
  const label = picker.label ?? (device ? t('运行设备') : t('项目目录'));
  const current = picker.items.find(item => item.id === picker.value);
  const group = { label };
  const icon = device ? <DeviceIcon/> : <Icon name="folder" size={16} animated/>;
  return <div className={'limi-workspace-location limi-workspace-' + kind}>
    <Listbox placement="above-start" items={picker.items.map(item => ({ ...item, group, icon: item.icon ?? icon }))}
      value={picker.value} onChange={picker.onChange} label={label} trigger={{
        className: 'limi-chat-control', disabled: disabled || picker.disabled,
        'aria-label': [label, current?.name].filter(Boolean).join(' '),
        title: [current?.name, current?.description].filter(Boolean).join(' · ') || label,
        children: <>
          {current?.icon ?? icon}
          <span key={current?.id}>{current?.name ?? label}</span>
        </>,
      }}/>
  </div>;
}

function WorkspaceOptions({ options, disabled }: { options: readonly WorkspaceOption[]; disabled?: boolean }) {
  const { t } = useLimiLocale();
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const open = expanded && !disabled;
  const dismiss = useCallback(() => setExpanded(false), []);
  usePopupPosition(open, trigger, panel, dismiss, 'above');
  useEffect(() => {
    if (disabled) dismiss();
    else if (open && trigger.current?.matches(':focus-visible')) {
      panel.current?.querySelector<HTMLInputElement>('input:enabled')?.focus({ preventScroll: true });
    }
  }, [disabled, dismiss, open]);
  return <div className="limi-workspace-more" onKeyDown={event => {
    if (open && event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      dismiss();
      trigger.current?.focus({ preventScroll: true });
    }
  }}>
    <button ref={trigger} type="button" className="limi-chat-control" disabled={disabled}
      aria-label={t('更多工作区选项')} title={t('更多工作区选项')} aria-haspopup="dialog"
      aria-expanded={open} aria-controls={id} onClick={() => setExpanded(!open)}
      onKeyDown={event => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          setExpanded(true);
        }
      }}>
      <Icon name="more" animated size={16}/>
    </button>
    <div ref={panel} id={id} className="limi-listbox limi-workspace-options"
      role="dialog" aria-label={t('工作区选项')} aria-hidden={!open}>
      <div className="limi-option-label">{t('工作区选项')}</div>
      {options.map(item => <Switch key={item.id} label={item.label} checked={item.checked}
        disabled={disabled || item.disabled} onChange={event => item.onChange(event.target.checked)}/>)}
    </div>
  </div>;
}

/** 宿主管理设备和目录的关联。切换位置不重建输入框，也不申请设备授权。 */
export function ComposerWorkspace({ children, device, project, options, context, disabled, className = '' }: ComposerWorkspaceProps) {
  const { t } = useLimiLocale();
  const visible = Boolean(device || project || options?.length || context);
  return <div className={'limi-composer-workspace ' + className}>
    {visible && <div className="limi-workspace-bar squircle" role="group" aria-label={t('工作区')}>
      {device && <LocationPicker kind="device" picker={device} disabled={disabled}/>}
      {project && <LocationPicker kind="project" picker={project} disabled={disabled}/>}
      {!!options?.length && <WorkspaceOptions options={options} disabled={disabled}/>}
      {context && <ContextUsage {...context} compact/>}
    </div>}
    {children}
  </div>;
}
