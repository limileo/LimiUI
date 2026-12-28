'use client';

import { useLimiLocale } from './locale';
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { Disclosure, type DisclosureProps } from './ai-disclosure';
import { FileIcon, Icon } from './icons';
import { ComposerAttachments, attachmentState, type ComposerAttachmentsProps } from './composer-attachments';
import { useSlidingIndicator } from './indicator';
import { VoiceInput, type VoiceInputProps } from './workflow/voice';

export type BubbleProps = DisclosureProps & {
  speaker?: 'assistant' | 'user';
  label?: string;
  avatar?: ReactNode;
  /** 传入摘要后，正文可展开或收起。 */
  summary?: string;
  children?: ReactNode;
  loading?: boolean;
  /** 仅新消息开启。加载历史记录时保持默认的静态展示。 */
  appear?: boolean;
  className?: string;
};

export function Bubble({
  speaker = 'assistant', label, avatar, summary, children, loading, appear, className = '',
  open, defaultOpen, onOpenChange,
}: BubbleProps) {
  const { t } = useLimiLocale();
  const spinner = loading && <span className="limi-spinner" aria-hidden />;
  return (
    <div role="group" aria-label={label ?? (speaker === 'user' ? t('我') : t('助手'))} aria-busy={loading}
      data-appear={appear} className={`limi-bubble limi-bubble-${speaker} ${className}`}>
      {avatar}
      <div className="limi-bubble-body" data-fold={summary ? true : undefined}>
        {summary ? (
          <Disclosure heading={<><span>{summary}</span>{spinner}</>}
            open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
            {children}
          </Disclosure>
        ) : <>{children}{spinner}</>}
      </div>
    </div>
  );
}

export type SenderVoiceOptions = Pick<VoiceInputProps, 'buttonLabel' | 'maxSeconds' | 'onRecord' | 'transcribe'>;

export type SenderProps = {
  attachments?: ComposerAttachmentsProps;
  voice?: boolean | SenderVoiceOptions;
  onFiles?: (files: File[]) => void;
  accept?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onSubmit: (message: string) => void;
  onCancel?: () => void;
  loading?: boolean;
  disabled?: boolean;
  placeholder?: string;
  label?: string;
  /** 保留输入与停止操作，只禁用提交。 */
  submitDisabled?: boolean;
  sendLabel?: string;
  stopLabel?: string;
  maxLength?: number;
  prefix?: ReactNode;
  className?: string;
};

export function Sender({
  attachments, onFiles, accept, voice,
  value, defaultValue = '', onChange, onSubmit, onCancel, loading, disabled, submitDisabled, placeholder: placeholderProp,
  label: labelProp, sendLabel: sendLabelProp, stopLabel: stopLabelProp, maxLength, prefix, className = '',
}: SenderProps) {
  const { t } = useLimiLocale();
  const placeholder = placeholderProp ?? t('输入消息…');
  const label = labelProp ?? t('消息');
  const sendLabel = sendLabelProp ?? t('发送');
  const stopLabel = stopLabelProp ?? t('停止生成');
  const textarea = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState(defaultValue);
  const [sent, setSent] = useState(0);
  const upload = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const showMic = Boolean(voice && !loading && !disabled);
  useEffect(() => { if (!showMic) setSpeaking(false); }, [showMic]);
  const dictating = showMic && speaking;
  const locked = disabled || loading || attachments?.disabled;
  const pending = attachments?.items.some(item => attachmentState(item) !== 'ready');
  function add(files: FileList | null) {
    if (!locked && files?.length) onFiles?.(Array.from(files));
  }
  const message = value ?? draft;
  const canSend = !disabled && !submitDisabled && !pending && !loading && !dictating && Boolean(message.trim());
  const separator = message && !/\s$/.test(message) ? '\n' : '';
  function change(next: string) {
    if (value === undefined) setDraft(next);
    onChange?.(next);
  }

  function submit() {
    if (!canSend) return;
    onSubmit(message);
    setSent(count => count + 1);
    if (value === undefined) setDraft('');
    textarea.current?.focus();
  }

  return (
    <div className={`limi-sender ${className}`} data-dragging={dragging && !locked || undefined}
      onDragOver={event => {
        if (!onFiles || !event.dataTransfer.types.includes('Files')) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = locked ? 'none' : 'copy';
        setDragging(!locked);
      }}
      onDragLeave={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={event => {
        setDragging(false);
        if (!onFiles || !event.dataTransfer.files.length) return;
        event.preventDefault();
        add(event.dataTransfer.files);
      }}>
      {attachments && <ComposerAttachments {...attachments} disabled={locked}/>}
      <textarea ref={textarea} rows={2} aria-label={label} placeholder={placeholder} maxLength={maxLength}
        value={message} disabled={disabled}
        onPaste={event => {
          if (!onFiles || !event.clipboardData.files.length) return;
          event.preventDefault();
          add(event.clipboardData.files);
        }}
        onChange={event => change(event.target.value)}
        onKeyDown={event => {
          // 输入法确认候选词时，部分浏览器只提供键码 229。
          if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
          event.preventDefault();
          if (!event.repeat) submit();
        }}
      />
      <div className="limi-sender-footer" data-dictating={dictating || undefined}>
        {onFiles && <>
          <input type="file" ref={upload} hidden multiple accept={accept} disabled={locked}
            onChange={event => { add(event.target.files); event.target.value = ''; }}/>
          <button type="button" className="limi-chat-control limi-sender-add" disabled={locked}
            aria-label={t('添加文件')} title={t('选择文件，也可以拖入或粘贴')} onClick={() => upload.current?.click()}>
            <Icon name="plus" size={17} animated/>
          </button>
        </>}
        {prefix}
        {showMic && <VoiceInput variant="icon" {...(typeof voice === 'object' ? voice : {})}
          maxLength={maxLength == null ? undefined : Math.max(0, maxLength - message.length - separator.length)}
          onActiveChange={setSpeaking} onConfirm={text => {
            change(message + separator + text);
            textarea.current?.focus({ preventScroll: true });
          }}/>}
        <button type="button" className="limi-chat-control limi-sender-submit"
          disabled={loading ? disabled || !onCancel : !canSend}
          aria-busy={loading && !onCancel}
          aria-label={loading && onCancel ? stopLabel : sendLabel} onClick={loading ? onCancel : submit}>
          {sent > 0 && <span key={sent} aria-hidden className="limi-send-ring" />}
          <svg className="limi-icon-pair" aria-hidden width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
            <rect data-visible={Boolean(loading && onCancel)} x="5" y="5" width="10" height="10" rx="1.5" />
            <path data-visible={!loading} d="M10 16V4m-6 6 6-6 6 6" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {loading && !onCancel && <span className="limi-spinner" aria-hidden />}
        </button>
      </div>
    </div>
  );
}

export type ChatChoice<T extends string = string> = {
  value: T;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
};

export type PromptsProps<T extends string = string> = {
  items: readonly ChatChoice<T>[];
  onSelect: (value: T) => void;
  label?: string;
  className?: string;
};

export function Prompts<T extends string>({ items, onSelect, label: labelProp, className = '' }: PromptsProps<T>) {
  const { t } = useLimiLocale();
  const label = labelProp ?? t('推荐问题');
  return (
    <div role="group" aria-label={label} className={`limi-prompts ${className}`}>
      {items.map(item => (
        <button type="button" className="limi-chat-control" key={item.value} disabled={item.disabled}
          onClick={() => onSelect(item.value)}>
          {item.icon}
          <span>{item.label}</span>
        </button>
      ))}
    </div>
  );
}

export type ConversationsProps<T extends string = string> = {
  items: readonly (ChatChoice<T> & { group?: string; pinned?: boolean })[];
  onPin?: (value: T, pinned: boolean) => void;
  value?: T;
  onChange: (value: T) => void;
  label?: string;
  className?: string;
};

export function Conversations<T extends string>({
  items,
  onPin,
  value,
  onChange,
  label: labelProp,
  className = '',
}: ConversationsProps<T>) {
  const { t } = useLimiLocale();
  const label = labelProp ?? t('会话列表');
  const group = useSlidingIndicator();
  const pinTarget = useRef<T | null>(null);
  useEffect(() => {
    if (pinTarget.current === null) return;
    const trigger = Array.from(group.current?.querySelectorAll<HTMLButtonElement>('[data-pin-id]') ?? []).find(
      (el) => el.dataset.pinId === pinTarget.current,
    );
    trigger?.focus({ preventScroll: true });
    pinTarget.current = null;
  }, [items, group]);
  const pinned = Symbol();
  const groups = new Map<string | symbol, (typeof items)[number][]>([[pinned, []]]);
  items.forEach((item) => {
    const key = item.pinned ? pinned : (item.group ?? '');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(item);
  });
  return (
    <div role="group" ref={group} aria-label={label} className={`limi-conversations ${className}`}>
      {Array.from(groups).map(
        ([key, list]) =>
          list.length > 0 && (
            <Fragment key={key === pinned ? 'pinned' : 'group-' + String(key)}>
              {key && <small className="limi-conv-label">{key === pinned ? t('已置顶') : String(key)}</small>}
              {list.map((item) => {
                const choice = (
                  <button
                    type="button"
                    className="limi-chat-control"
                    key={item.value}
                    disabled={item.disabled}
                    aria-current={item.value === value ? 'true' : undefined}
                    onClick={() => {
                      if (value !== item.value) onChange(item.value);
                    }}
                  >
                    {item.icon ?? (
                      <svg
                        aria-hidden
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.25"
                      >
                        <path
                          strokeLinejoin="round"
                          d="M2 5a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3H7l-4.5 2V11A3 3 0 0 1 2 9Z"
                        />
                      </svg>
                    )}
                    <span>{item.label}</span>
                  </button>
                );
                return onPin ? (
                  <div key={item.value} className="limi-conv-row">
                    {choice}
                    <button
                      type="button"
                      className="limi-chat-control"
                      aria-label={
                        t(item.pinned ? '取消置顶{0}' : '置顶{0}', typeof item.label === 'string' ? item.label : item.value)
                      }
                      aria-pressed={!!item.pinned}
                      disabled={item.disabled}
                      data-pin-id={item.value}
                      onClick={() => {
                        pinTarget.current = item.value;
                        onPin(item.value, !item.pinned);
                      }}
                    >
                      <Icon name="pin" size={14} animated />
                    </button>
                  </div>
                ) : (
                  choice
                );
              })}
            </Fragment>
          ),
      )}
    </div>
  );
}

export type AttachmentsProps = {
  items: readonly (Pick<File, 'name' | 'size'> & { type?: string })[];
  onAdd?: (files: File[]) => void;
  onRemove?: (index: number) => void;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  addLabel?: string;
  removeLabel?: string;
  className?: string;
};

function fileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}

/** 仅将本地文件交给调用方，不发起上传。 */
export function Attachments({
  items, onAdd, onRemove, accept, multiple = true, disabled, addLabel: addLabelProp, removeLabel: removeLabelProp, className = '',
}: AttachmentsProps) {
  const { t } = useLimiLocale();
  const addLabel = addLabelProp ?? t('添加附件');
  const removeLabel = removeLabelProp ?? t('移除');
  const input = useRef<HTMLInputElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  // 删除前面的文件时，不重放其他行的入场。允许重复添加同名同大小文件。
  const occurrences = new Map<string, number>();
  function keyFor(file: Pick<File, 'name' | 'size'>) {
    const id = `${file.name}-${file.size}`;
    const order = occurrences.get(id) ?? 0;
    occurrences.set(id, order + 1);
    return `${id}-${order}`;
  }

  return (
    <div className={`limi-attachments ${className}`} data-ready={ready}>
      {items.map((item, index) => (
        <div key={keyFor(item)} className="limi-attachment">
          <FileIcon fileName={item.name} mimeType={item.type} />
          <span title={item.name} dir="auto">{item.name}</span>
          <small>{fileSize(item.size)}</small>
          {onRemove && (
            <button type="button" className="limi-chat-control" disabled={disabled}
              aria-label={`${removeLabel} ${item.name}`} onClick={() => onRemove(index)}>
              <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
                <path d="m3 3 8 8M3 11l8-8" />
              </svg>
            </button>
          )}
        </div>
      ))}
      {onAdd && <>
        <input ref={input} hidden type="file" disabled={disabled} multiple={multiple} accept={accept}
          onChange={event => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = '';
            if (files.length) onAdd(files);
          }} />
        <button type="button" className="limi-chat-control" disabled={disabled} onClick={() => input.current?.click()}>
          <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
            <path d="m7 9 4-4a1.5 1.5 0 0 1 2 2l-5 5a3 3 0 0 1-4-4l5-5a4 4 0 0 1 5.5 5.5L9 14" transform="translate(-1 0)" />
          </svg>
          {addLabel}
        </button>
      </>}
    </div>
  );
}
