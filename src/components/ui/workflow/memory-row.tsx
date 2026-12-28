import { useLimiLocale } from '../locale';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Icon } from '../icons';
import type { MemoryItem } from './operations';

type MemoryRowProps = {
  item: MemoryItem;
  hint: string;
  open: boolean;
  busy: boolean;
  onEdit: () => void;
  onReveal: (open: boolean) => void;
  onDelete: () => void;
};

export function MemoryRow({ item, hint, open, busy, onEdit, onReveal, onDelete }: MemoryRowProps) {
  const { t } = useLimiLocale();
  const scope = item.scope === 'session' ? t('本次对话') : t('长期记忆');
  const details = item.source ? scope + ' · ' + item.source : scope;
  const actionLabel = open ? t('收起删除操作，') + item.text : t('编辑{0}', item.text);
  const row = useRef<HTMLDivElement>(null);
  const edit = useRef<HTMLButtonElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; start: number; width: number } | null>(null);
  const moved = useRef(false);
  const [offset, slide] = useState<number>();

  useEffect(() => {
    if (!open || busy) return;
    const dismiss = (e: Event) => {
      if (!row.current?.contains(e.target as Node)) onReveal(false);
    };
    document.addEventListener('pointerdown', dismiss, true);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss, true);
      document.removeEventListener('focusin', dismiss);
    };
  }, [open, busy, onReveal]);

  function start(e: PointerEvent<HTMLDivElement>) {
    if (busy || !e.isPrimary || e.button !== 0 || !action.current) return;
    // 从当前视觉位置接手，允许在收回动画结束前反向拖动。
    const rect = action.current.getBoundingClientRect();
    const visible = e.currentTarget.getBoundingClientRect().right - rect.left;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, width: rect.width, start: visible };
    moved.current = false;
    (e.target as Element).closest('button')?.setPointerCapture(e.pointerId);
  }

  function move(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = d.x - e.clientX;
    if (!moved.current) {
      const dy = Math.abs(d.y - e.clientY);
      if (Math.max(Math.abs(dx), dy) < 6) return;
      moved.current = true;
      if (dy >= Math.abs(dx)) {
        drag.current = null;
        return;
      }
    }
    slide(Math.max(0, Math.min(d.width, d.start + dx)));
  }

  function end(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    slide(undefined);
    if (e.type === 'pointerup' && moved.current && !busy) {
      const next = d.start + d.x - e.clientX >= d.width * (open ? 0.65 : 0.35);
      if (next !== open) onReveal(next);
    }
  }

  function dismiss() {
    onReveal(false);
    edit.current?.focus({ preventScroll: true });
  }

  return (
    <div
      ref={row}
      className="limi-memory-row squircle"
      data-open={open}
      data-dragging={offset != null}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onClickCapture={(e) => {
        // 浏览器会在拖动松手后合成 click，不能接着触发编辑或删除。
        if (moved.current && e.detail) e.stopPropagation();
      }}
      onKeyDown={(e) => {
        if (busy || e.altKey || e.metaKey || e.ctrlKey) return;
        if (e.key === 'ArrowLeft' || e.key === 'Delete') {
          if (!open) onReveal(true);
          requestAnimationFrame(() => action.current?.focus({ preventScroll: true }));
        } else if (open && (e.key === 'Escape' || e.key === 'ArrowRight')) {
          dismiss();
        } else return;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <button
        ref={edit}
        type="button"
        className="limi-memory-edit"
        disabled={busy}
        aria-label={actionLabel + ' ' + details}
        aria-describedby={open ? undefined : hint}
        aria-keyshortcuts="ArrowLeft Delete"
        onClick={open ? dismiss : onEdit}
      >
        <span>{item.text}</span>{' '}
        <small>{details}</small>
      </button>
      <button
        ref={action}
        type="button"
        className="limi-memory-delete"
        style={offset == null ? undefined : { transform: `translateX(calc(100% - ${offset}px))` }}
        disabled={!open || busy}
        aria-hidden={!open}
        aria-label={t('确认删除{0}', item.text)}
        aria-busy={open && busy}
        onClick={onDelete}
      >
        <Icon name="trash" animated size={15} />
        {t('确认删除')}
      </button>
    </div>
  );
}
