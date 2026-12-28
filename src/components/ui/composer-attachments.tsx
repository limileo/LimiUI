'use client';

import { useLimiLocale } from './locale';
import { useEffect, useId, useRef, useState } from 'react';
import { FileIcon, Icon } from './icons';
import { formatSize, getFileIconName } from './file-types';
import { Dialog } from './surfaces';

export type ComposerAttachment = {
  id: string;
  name: string;
  type?: string;
  size?: number;
  file?: File;
  /** 已有的图片预览地址由调用方管理。 */
  src?: string;
  state?: 'waiting' | 'uploading' | 'ready' | 'error';
  progress?: number;
  error?: string;
};

export type ComposerAttachmentsProps = {
  items: readonly ComposerAttachment[];
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
  onOpen?: (id: string) => void;
  disabled?: boolean;
  label?: string;
  className?: string;
};

export function attachmentState(item: ComposerAttachment) {
  // 后端明确返回成功前，即使网络层传完了最后一个字节，也不能发送。
  return item.state ?? (item.progress == null || (Number.isFinite(item.progress) && item.progress >= 100) ? 'ready' : 'uploading');
}

function Thumbnail({ item }: { item: ComposerAttachment }) {
  const { file, name, src } = item;
  const [preview, setPreview] = useState<{ file: File; url: string }>();
  const [failed, fail] = useState<string>();
  useEffect(() => {
    if (src || !file || !URL.createObjectURL) return;
    const url = URL.createObjectURL(file);
    setPreview({ file, url });
    return () => URL.revokeObjectURL(url);
  }, [file, src]);
  const url = src || (preview && preview.file === file ? preview.url : undefined);
  // 只让浏览器解码图片。预览失败时仍能查看名称和移除文件。
  if (!url || failed === url) return <FileIcon fileName={name} mimeType={item.type} size={24}/>;
  // eslint-disable-next-line @next/next/no-img-element -- 独立 React 包的本地 blob 预览，无需服务端优化。
  return <img src={url} alt={name} draggable={false} onError={() => fail(url)}/>;
}

type TileProps = Omit<ComposerAttachmentsProps, 'items' | 'label' | 'className'> & {
  item: ComposerAttachment;
  inspect: () => void;
};

function Tile({ item, disabled, onRemove, onRetry, onOpen, inspect }: TileProps) {
  const { t } = useLimiLocale();
  const statusId = useId();
  const { id, name, type, progress = 0 } = item;
  const state = attachmentState(item);
  const busy = state === 'waiting' || state === 'uploading';
  const retry = state === 'error' && onRetry;
  const percent = state === 'ready' ? 100 : state === 'uploading' && Number.isFinite(progress)
    ? Math.round(Math.max(0, Math.min(100, progress))) : 0;
  const image = getFileIconName(name, type) === 'file-img' && (item.file || item.src);
  const status = state === 'error' ? item.error || t('上传失败') : state === 'waiting' ? t('等待上传')
    : busy ? t('上传中 ') + percent + '%' : t('已就绪');
  const external = state === 'ready' && onOpen;
  const action = retry ? t('重试') : external ? t('打开') : t('查看');
  return <div className="limi-tile" role="listitem" data-state={state}>
    <button className="limi-tile-face" type="button" disabled={disabled} title={name + ' · ' + status}
      aria-label={action + ' ' + name} aria-describedby={statusId} aria-haspopup={!retry && !external ? 'dialog' : undefined}
      onClick={() => retry ? retry(id) : external ? external(id) : inspect()}>
      {retry ? <Icon name="retry" size={21} animated/> :
        image && state !== 'error' ? <Thumbnail item={item}/> : <FileIcon fileName={name} mimeType={type} size={24} animated/>}
      {(!image || state === 'error') && <span>{retry ? t('重试') : state === 'error' ? t('上传失败') : name}</span>}
    </button>
    <span id={statusId} hidden>{status}</span>
    <svg className="limi-tile-frame" viewBox="0 0 60 60" aria-hidden="true" fill="none">
      <path pathLength="100" strokeDasharray="100" strokeDashoffset={100 - percent}
        d="M30 1H43C55 1 59 5 59 17V43C59 55 55 59 43 59H17C5 59 1 55 1 43V17C1 5 5 1 17 1Z"/>
    </svg>
    <span className="limi-tile-percent" role={busy ? 'progressbar' : undefined} aria-hidden={!busy}
      aria-label={name} aria-valuetext={status} aria-valuenow={busy ? percent : undefined}>
      {state === 'waiting' ? <Icon name="clock" size={12}/> : percent + '%'}
    </span>
    {onRemove && <button type="button" className="limi-tile-remove" aria-label={t('移除 {0}', name)}
      disabled={disabled} onClick={event => {
        const button = event.currentTarget;
        if (button.matches(':focus-visible')) {
          const tile = button.parentElement!;
          const neighbor = tile.nextElementSibling ?? tile.previousElementSibling;
          (neighbor?.querySelector<HTMLButtonElement>('.limi-tile-remove') ??
            button.closest('.limi-sender')?.querySelector('textarea'))?.focus();
        }
        onRemove(id);
      }}><Icon name="close" size={12}/></button>}
  </div>;
}

export function ComposerAttachments({ items, label: labelProp, className = '', ...controls }: ComposerAttachmentsProps) {
  const { t } = useLimiLocale();
  const label = labelProp ?? t('消息附件');
  const [selected, select] = useState<string>();
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const active = items.find(item => item.id === selected);
  const last = items.at(-1)?.id;
  const uploading = items.find(item => attachmentState(item) === 'uploading')?.id;
  useEffect(() => {
    const node = list.current;
    if (!node || !uploading) return;
    // 只移动附件条。普通进度变化及手动滚动不会反复触发定位。
    const tile = node.querySelector<HTMLElement>('[data-state="uploading"]');
    if (!tile) return;
    const right = tile.offsetLeft + tile.offsetWidth + 10 - node.clientWidth;
    if (right > node.scrollLeft) node.scrollLeft = right;
    else if (tile.offsetLeft - 4 < node.scrollLeft) node.scrollLeft = tile.offsetLeft - 4;
  }, [uploading]);
  const previous = useRef(last);
  useEffect(() => {
    if (!uploading && last && previous.current && previous.current !== last && list.current &&
        items.some(item => item.id === previous.current)) list.current.scrollLeft = list.current.scrollWidth;
    previous.current = last;
  }, [last, items, uploading]);
  if (!items.length) return null;
  return <>
    <div ref={list} className={'limi-composer-attachments ' + className} role="list" aria-label={label}>
      {items.map(item => <Tile key={item.id} item={item} {...controls}
        inspect={() => { select(item.id); setOpen(true); }}/>)}
    </div>
    {active && <Dialog open={open} onClose={() => setOpen(false)} className="limi-tile-preview"
      title={active.name} description={active.error || (active.size != null && Number.isFinite(active.size) && active.size >= 0 ? formatSize(active.size) : undefined)}>
      {getFileIconName(active.name, active.type) === 'file-img' && (active.file || active.src)
        ? <Thumbnail item={active}/> : <FileIcon fileName={active.name} mimeType={active.type} size={56}/>}
    </Dialog>}
  </>;
}
