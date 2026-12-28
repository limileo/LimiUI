'use client';

import { useLimiLocale } from './locale';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Button } from './actions';
import { ModelPicker, type ModelPickerProps } from './ai-workspace';
import { usePopupPosition } from './listbox';
import { Icon } from './icons';
import { Slider } from './slider';
import { EffortParticles } from './effort-particles';
import { Dialog } from './surfaces';

export type PermissionMode = 'read-only' | 'workspace' | 'full-access';
export type ReasoningEffort = 'low' | 'medium' | 'high' | 'xhigh';

type PickerProps<T> = {
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  className?: string;
  label?: string;
};

export type PermissionPickerProps = PickerProps<PermissionMode> & {
  /** 仅在宿主允许时展示完全访问，选择后还需要二次确认。 */
  allowFullAccess?: boolean;
};

function PermissionMark({ mode }: { mode: PermissionMode }) {
  return <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor"
    strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M10 1.9 17 4.6v4.8c0 4.3-3 7.1-7 8.9-4-1.8-7-4.6-7-8.9V4.6Z"/>
    {mode === 'read-only' ? <><rect x="7.3" y="9" width="5.4" height="4.3" rx="1.1"/>
      <path d="M8.4 9V7.5a1.6 1.6 0 1 1 3.2 0V9"/></>
      : mode === 'workspace' ? <path d="m6.9 9.8 2.1 2.1 4.2-4.5"/> : <path d="M10 6v4.4m0 2.7v.1"/>}
  </svg>;
}

const modes = [
  { id: 'read-only', name: '只读', description: '查看资料和提出建议，禁止写入。' },
  { id: 'workspace', name: '工作区', description: '可编辑项目文件，越界操作需确认。' },
  { id: 'full-access', name: '完全访问', description: '允许访问工作区以外的文件和网络。' },
] as const;

/** 只提交权限偏好。实际可用范围和每次工具调用的授权由宿主校验。 */
export function PermissionPicker({
  value, onChange, allowFullAccess = false, disabled, label: labelProp, className = '',
}: PermissionPickerProps) {
  const { t } = useLimiLocale();
  const label = labelProp ?? t('会话权限');
  const [confirm, setConfirm] = useState(false);
  useEffect(() => { setConfirm(false); }, [disabled, value, allowFullAccess]);
  const group = { label };
  const items = modes.filter(item => item.id !== 'full-access' || allowFullAccess)
    .map(item => ({ ...item, name: t(item.name), description: t(item.description), group, icon: <PermissionMark mode={item.id}/> }));
  return <>
    <ModelPicker className={'limi-permission-picker ' + className} label={label} items={items} value={value}
      disabled={disabled} onChange={id => {
        if (id === 'full-access') setConfirm(true);
        else onChange(id as PermissionMode);
      }}/>
    {allowFullAccess && <Dialog open={confirm && !disabled} title={t('切换到完全访问？')}
      description={t('助手可能修改项目以外的文件或访问网络。请先确认本次会话的任务范围，实际权限由应用控制。')}
      className="limi-permission-confirm" onClose={() => setConfirm(false)}>
      <div>
        <Button variant="secondary" onClick={() => setConfirm(false)}>{t('取消')}</Button>
        <Button disabled={!confirm || !allowFullAccess || disabled} onClick={() => {
          setConfirm(false);
          onChange('full-access');
        }}>{t('确认切换')}</Button>
      </div>
    </Dialog>}
  </>;
}

export type ReasoningPickerProps = PickerProps<ReasoningEffort> & {
  efforts?: readonly ReasoningEffort[];
  defaultEffort?: ReasoningEffort;
  modelPicker?: Pick<ModelPickerProps, 'items' | 'value' | 'onChange'>;
  variant?: 'popover' | 'inline';
};

const levels = [
  { id: 'low', name: '低' },
  { id: 'medium', name: '中' },
  { id: 'high', name: '高' },
  { id: 'xhigh', name: '极高' },
] as const;

function Bolt() {
  return <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
    <path d="M10.7 2.5c.8-1 2.4-.36 2.14.9l-.95 4.33h4.23a1.12 1.12 0 0 1 .88 1.82l-7.66 8.1c-.86.93-2.34.22-2.07-1l.94-4.35H4a1.15 1.15 0 0 1-.87-1.9Z"/>
  </svg>;
}

export function ReasoningPicker({
  value, onChange, efforts, disabled, label: labelProp, className = '',
  defaultEffort = 'medium', modelPicker, variant = 'popover',
}: ReasoningPickerProps) {
  const { t } = useLimiLocale();
  const label = labelProp ?? t('推理强度');
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLSpanElement>(null);
  const [expanded, setExpanded] = useState(false);
  const dismiss = useCallback(() => setExpanded(false), []);
  const items = levels.filter(item => !efforts || efforts.includes(item.id))
    .map(item => ({ ...item, name: t(item.name) }));
  const index = items.findIndex(item => item.id === value);
  const selected = items[index]?.name ?? t('未选择');
  const reset = items.find(item => item.id === defaultEffort) ?? items[0];
  const model = modelPicker?.items.find(item => item.id === modelPicker.value);
  const inline = variant === 'inline';
  const locked = disabled || (!items.length && !modelPicker);
  const open = expanded && !locked && !inline;

  usePopupPosition(open, trigger, panel, dismiss, 'above');
  useEffect(() => { if (locked || inline) dismiss(); }, [locked, inline, dismiss]);
  useEffect(() => {
    if (open && trigger.current?.matches(':focus-visible')) slider.current?.focus({ preventScroll: true });
  }, [open]);

  const content = <>
    <div className="limi-effort-heading">
      <Bolt key={'bolt-' + selected}/>
      <strong key={selected} aria-live="polite">{selected}</strong>
      <button type="button" className="limi-chat-control" aria-label={t('重置{0}', label)}
        title={reset ? t('恢复默认档位 · ') + reset.name : t('没有可用档位')}
        disabled={disabled || !reset} aria-disabled={value === reset?.id}
        onClick={() => { if (reset && reset.id !== value) onChange(reset.id); }}>
        <Icon name="reset" size={16} animated/>
      </button>
    </div>
    {modelPicker ? <ModelPicker {...modelPicker} disabled={disabled} className="limi-effort-model"/> :
      <span className="limi-effort-caption">{label}</span>}
    {items.length > 0 && <Slider variant="steps" ref={slider} className="limi-effort-slider"
      fillContent={<EffortParticles stops={items.map(item => levels.findIndex(level => level.id === item.id))}/>}
      aria-label={label} min={0} max={items.length - 1} step={1} value={Math.max(0, index)}
      disabled={disabled || items.length < 2} showTooltip={false}
      formatValue={n => items[n].name} onValueChange={n => onChange(items[n].id)}/>}
  </>;

  if (inline) return <div role="group" aria-label={label} className={'limi-effort-panel squircle ' + className}>{content}</div>;
  return <div className={'limi-reasoning-picker ' + className}
    onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        event.preventDefault();
        event.stopPropagation();
        dismiss();
        trigger.current?.focus({ preventScroll: true });
      }
    }}>
    <button type="button" ref={trigger} className="limi-chat-control" aria-haspopup="dialog"
      aria-label={[label, model?.name, selected].filter(Boolean).join(' ')} title={label + ' · ' + selected}
      aria-controls={id} aria-expanded={open} disabled={locked}
      onClick={() => setExpanded(!open)}
      onKeyDown={event => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          setExpanded(true);
          if (open) slider.current?.focus();
        }
      }}>
      <Bolt/>{model && <span>{model.name}</span>} <b key={selected}>{selected}</b>
    </button>
    <div id={id} ref={panel} className="limi-listbox limi-effort-panel" role="dialog"
      aria-label={label} aria-hidden={!open}>
      {content}
    </div>
  </div>;
}
