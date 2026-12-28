import { useEffect, useRef, type ReactNode } from 'react';
import { durationMs } from './shared';

type RowProps = { label: string; speed: number; anchor: string; paused: boolean; children: ReactNode };

export function ShowcaseRow({ label, speed, anchor, paused, children }: RowProps) {
  const ref = useRef<HTMLDivElement>(null);
  const pause = useRef<(value: boolean) => void>(() => {});

  useEffect(() => {
    const row = ref.current!;
    const strip = row.firstElementChild as HTMLElement;
    const cards = Array.from(strip.children) as HTMLElement[];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const events = new AbortController();
    const { signal } = events;
    let visible = false, stopped = false, hovering = false, focused = false;
    let position = 0, span = 0, last = 0, frame = 0, resume = 0, elapsed = 0;
    const ramp = durationMs(getComputedStyle(row).getPropertyValue('--limi-time-move')) || 280;
    let drag: { x: number; start: number; id: number } | undefined;
    let slots: { card: HTMLElement; edge: number; wrap: number }[] = [];

    // 每张卡片只挂载一次。整行匀速平移，完全移出视野后才把单张卡片换到另一头。
    function move(x: number) {
      if (!span) return;
      position = ((x % span) + span) % span;
      for (const slot of slots) {
        const wrap = Math.floor((slot.edge + position) / span);
        if (slot.wrap === wrap) continue;
        slot.wrap = wrap;
        slot.card.style.translate = -wrap * span + 'px';
      }
      strip.style.transform = 'translate3d(' + position + 'px,0,0)';
    }

    function measure() {
      const center = cards.find(card => card.contains(document.activeElement)) ??
        cards.find(card => card.dataset.sample === anchor) ?? cards[0];
      if (!center) return;
      span = strip.offsetWidth;
      const gutter = parseFloat(getComputedStyle(strip).columnGap) / 2;
      slots = cards.map(card => ({ card, edge: card.offsetLeft + card.offsetWidth + gutter, wrap: -1 }));
      const middle = row.clientWidth / 2;
      // 宽屏第二行从两张卡片的接缝开始，手机对齐单张卡片的中心。
      const stagger = speed > 0 && row.clientWidth > 900 &&
        center.offsetWidth + gutter <= middle * .92 && !center.contains(document.activeElement);
      move(middle - center.offsetLeft - (stagger ? center.offsetWidth + gutter : center.offsetWidth / 2));
    }

    function tick(now: number) {
      const dt = last ? Math.min(50, now - last) : 0;
      last = now;
      elapsed = Math.min(ramp, elapsed + dt);
      const velocity = speed * (1 - (1 - elapsed / ramp) ** 3);
      move(position + velocity * dt / 1000);
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      const running = visible && !document.hidden && !stopped && !hovering && !focused && !drag &&
        !resume && !motion.matches && !row.closest('[data-motion="reduced"]');
      if (running && !frame) frame = requestAnimationFrame(tick);
      if (!running && frame) {
        cancelAnimationFrame(frame);
        frame = last = elapsed = 0;
      }
    }
    pause.current = value => { stopped = value; sync(); };
    function rest() {
      window.clearTimeout(resume);
      resume = window.setTimeout(() => { resume = 0; sync(); }, 2600);
      sync();
    }

    row.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse') { hovering = true; sync(); }
    }, { signal });
    row.addEventListener('pointerleave', () => { hovering = false; sync(); }, { signal });
    row.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return;
      if (e.pointerType !== 'mouse') rest();
      const target = e.target as Element;
      if (target.closest('textarea, pre, [role="slider"]')) return;
      if (e.pointerType === 'mouse' && target.closest('input, button, a, label')) return;
      drag = { x: e.clientX, start: position, id: e.pointerId };
      sync();
    }, { signal });
    window.addEventListener('pointermove', e => {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x;
      if (!row.hasAttribute('data-dragging')) {
        if (Math.abs(dx) < 6) return;
        row.setPointerCapture(e.pointerId);
        row.toggleAttribute('data-dragging', true);
      }
      move(drag.start + dx);
    }, { signal });
    function end(e: PointerEvent) {
      if (drag?.id !== e.pointerId) return;
      drag = undefined;
      row.removeAttribute('data-dragging');
      rest();
    }
    window.addEventListener('pointerup', end, { signal });
    window.addEventListener('pointercancel', end, { signal });
    row.addEventListener('wheel', e => {
      if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      move(position - e.deltaX);
      rest();
    }, { signal, passive: false });
    row.addEventListener('keydown', e => {
      if (e.target !== row || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      move(position + (e.key === 'ArrowLeft' ? 1 : -1) * Math.min(320, row.clientWidth * .75));
    }, { signal });
    row.addEventListener('focusin', e => {
      const target = e.target as HTMLElement;
      focused = target.matches(':focus-visible, textarea');
      sync();
      const card = target.closest('.specimen');
      if (!card || !focused) return;
      const bounds = row.getBoundingClientRect(), item = card.getBoundingClientRect();
      const inset = Math.min(56, bounds.width * .04);
      if (item.left < bounds.left + inset || item.right > bounds.right - inset) {
        move(position + (bounds.left + bounds.right - item.left - item.right) / 2);
      }
    }, { signal });
    row.addEventListener('focusout', () => { focused = false; sync(); }, { signal });

    const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    visibility.observe(row);
    const size = new ResizeObserver(measure);
    size.observe(row);
    size.observe(strip);
    const settings = new MutationObserver(sync);
    for (let el: HTMLElement | null = row; el; el = el.parentElement) {
      settings.observe(el, { attributes: true, attributeFilter: ['data-motion'] });
    }
    motion.addEventListener('change', sync, { signal });
    document.addEventListener('visibilitychange', sync, { signal });
    measure();
    return () => {
      events.abort();
      window.clearTimeout(resume);
      cancelAnimationFrame(frame);
      visibility.disconnect();
      size.disconnect();
      settings.disconnect();
    };
  }, [speed, anchor]);

  useEffect(() => pause.current(paused), [paused]);
  return <div className="sample-row" ref={ref} tabIndex={0} role="group" aria-label={label} aria-keyshortcuts="ArrowLeft ArrowRight">
    <div className="sample-strip">{children}</div>
  </div>;
}
