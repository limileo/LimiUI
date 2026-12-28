'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import type { createRenderer, SceneOptions } from './scenes/renderers';

export type SceneProps = {
  height?: CSSProperties['height'];
  color?: string;
  speed?: number;
  paused?: boolean;
  /** 轻微跟随鼠标或笔，不接管触屏滚动。 */
  interactive?: boolean;
  /** 未命名的场景是装饰背景，不参与无障碍阅读。 */
  label?: string;
  className?: string;
  style?: CSSProperties;
};

export type GlobeRoute = {
  /** 经纬度以 [纬度, 经度] 的顺序传入，单位为度。 */
  from: readonly [number, number];
  to: readonly [number, number];
};
export type DotGlobeProps = SceneProps & {
  variant?: 'horizon' | 'sphere';
  longitude?: number;
  routes?: readonly GlobeRoute[];
};
export type ParticleWaveProps = SceneProps & { amplitude?: number };
export type OrbitCoreProps = SceneProps & { rings?: number };
export type BeamFlowProps = SceneProps & { lanes?: number };

type Settings = SceneProps & { options: SceneOptions };

function mount(canvas: HTMLCanvasElement, initial: Settings) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const ctx = context;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let settings = initial;
  let factory: typeof createRenderer | undefined;
  let draw: ReturnType<typeof createRenderer> | undefined;
  let visible = false, loading = false, disposed = false;
  let frame = 0, previous = 0, seconds = 0;
  let targetX = 0, targetY = 0, x = 0, y = 0;
  let width = 0, height = 0, ink = '', paper = '';
  const speed = () => {
    const value = settings.speed ?? 1;
    return Number.isFinite(value) ? Math.max(0, Math.min(3, value)) : 1;
  };
  const amplitude = () => {
    const value = settings.options.kind === 'wave' ? settings.options.amplitude : 1;
    return Number.isFinite(value) ? Math.max(0, Math.min(1.5, value)) : 1;
  };
  let strength = amplitude();
  const reduced = () => media.matches || !!canvas.closest('[data-motion="reduced"]');

  // 只在构图切换时保留上一帧。用同一条 Limi Motion 曲线混合两次绘制，
  // 快速反向时从当前合成画面继续，不需要让两个场景同时运行。
  let transition: { image: HTMLCanvasElement; clock: Animation } | undefined;
  function finishTransition() {
    transition?.clock.cancel();
    transition = undefined;
  }
  function transitionFromCurrent() {
    if (!frame || reduced() || !canvas.animate) return;
    const style = getComputedStyle(canvas);
    const duration = style.getPropertyValue('--limi-time-base').trim();
    const ms = parseFloat(duration) * (duration.endsWith('ms') ? 1 : 1000);
    if (!(ms > 0)) return;
    const image = document.createElement('canvas');
    image.width = canvas.width;
    image.height = canvas.height;
    image.getContext('2d')?.drawImage(canvas, 0, 0);
    finishTransition();
    const easing = style.getPropertyValue('--limi-ease-in').trim() || 'ease-out';
    transition = { image, clock: canvas.animate([], { duration: ms, easing }) };
  }
  function paint() {
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    draw?.({ time: seconds, x, y, ink, paper, strength });
    ctx.restore();
    if (!transition) return;
    const progress = transition.clock.effect?.getComputedTiming().progress;
    if (progress == null) return finishTransition();
    ctx.save();
    ctx.globalCompositeOperation = 'destination-in';
    ctx.globalAlpha = progress;
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 1 - progress;
    ctx.drawImage(transition.image, 0, 0, width, height);
    ctx.restore();
  }

  function tick(now: number) {
    const delta = now - previous;
    // 在高刷屏上也按时间推进。重返前台时忽略后台停留的时间。
    if (delta >= 1000 / 60 - 1) {
      previous = now;
      const dt = Math.min(delta, 64) / 1000;
      seconds += dt * speed();
      const mix = 1 - Math.exp(-dt * 9);
      strength += (amplitude() - strength) * (1 - Math.exp(-dt * 16));
      x += (targetX - x) * mix;
      y += (targetY - y) * mix;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    finishTransition();
    canvas.dataset.playing = 'false';
  }

  function sync() {
    if (disposed || !visible || document.hidden) return stop();
    if (!factory) {
      if (!loading) {
        loading = true;
        void import('./scenes/renderers').then(module => {
          if (disposed) return;
          factory = module.createRenderer;
          sync();
        }).catch(() => { loading = false; });
      }
      return;
    }
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return stop();
    const scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4_000_000 / (w * h)));
    const pw = Math.round(w * scale), ph = Math.round(h * scale);
    if (width !== w || height !== h || canvas.width !== pw || canvas.height !== ph) {
      finishTransition();
      width = w;
      height = h;
      canvas.width = pw;
      canvas.height = ph;
      ctx.setTransform(pw / w, 0, 0, ph / h, 0, 0);
      draw = undefined;
    }
    draw ??= factory(ctx, width, height, settings.options);
    const style = getComputedStyle(canvas);
    ink = style.color;
    paper = style.getPropertyValue('--limi-surface').trim() || '#fff';
    const still = reduced();
    if (still || !settings.interactive) x = y = targetX = targetY = 0;
    const paused = still || settings.paused || !speed();
    if (paused) {
      strength = amplitude();
      finishTransition();
    }
    paint();
    canvas.dataset.ready = 'true';
    if (paused) return stop();
    if (!frame) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
      canvas.dataset.playing = 'true';
    }
  }

  function move(event: PointerEvent) {
    if (!frame || !settings.interactive || event.pointerType === 'touch') return;
    targetX = 2 * event.offsetX / width - 1;
    targetY = 2 * event.offsetY / height - 1;
  }
  function leave() { targetX = targetY = 0; }
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  const size = new ResizeObserver(sync);
  const theme = new MutationObserver(sync);
  for (let node: Element | null = canvas; node; node = node.parentElement) {
    theme.observe(node, { attributes: true, attributeFilter: ['data-theme', 'data-motion'] });
  }
  view.observe(canvas);
  size.observe(canvas);
  media.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('resize', sync);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerleave', leave);
  canvas.addEventListener('pointercancel', leave);

  return {
    update(next: Settings) {
      const before = settings.options;
      settings = next;
      if (next.options.kind !== 'wave' &&
          Object.entries(next.options).some(([key, value]) => Reflect.get(before, key) !== value)) {
        // 音量和地理坐标可以高频更新，只有离散的布局选项需要换景。
        if (before.kind === 'orbit' || before.kind === 'flow' ||
            (before.kind === 'globe' && next.options.kind === 'globe' && before.variant !== next.options.variant)) {
          transitionFromCurrent();
        }
        draw = undefined;
      }
      sync();
    },
    dispose() {
      disposed = true;
      stop();
      view.disconnect();
      size.disconnect();
      theme.disconnect();
      media.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('resize', sync);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('pointercancel', leave);
    },
  };
}

function Scene(settings: Settings) {
  const { options, label, height, color, className, style, interactive } = settings;
  const canvas = useRef<HTMLCanvasElement>(null);
  const player = useRef<ReturnType<typeof mount>>(undefined);
  useEffect(() => {
    if (!player.current) player.current = mount(canvas.current!, settings);
    else player.current.update(settings);
  }, [settings]);
  useEffect(() => () => {
    player.current?.dispose();
    player.current = undefined;
  }, []);
  return <canvas ref={canvas} className={['limi-scene', className].filter(Boolean).join(' ')}
    data-scene={options.kind} data-interactive={interactive || undefined}
    style={{ height, color, ...style }} role={label ? 'img' : undefined}
    aria-label={label} aria-hidden={label ? undefined : true} />;
}

export function DotGlobe({ variant = 'horizon', longitude = 102, routes, ...props }: DotGlobeProps) {
  return <Scene {...props} options={{ kind: 'globe', variant, longitude, routes }} />;
}
export function ParticleWave({ amplitude = 1, ...props }: ParticleWaveProps) {
  return <Scene {...props} options={{ kind: 'wave', amplitude }} />;
}
export function OrbitCore({ rings = 4, ...props }: OrbitCoreProps) {
  return <Scene {...props} options={{ kind: 'orbit', rings }} />;
}
export function BeamFlow({ lanes = 7, ...props }: BeamFlowProps) {
  return <Scene {...props} options={{ kind: 'flow', lanes }} />;
}
