'use client';

import { useEffect, useRef } from 'react';

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const tailHues = [166, 185, 251, 366];
const hues = [150, 172, 270, 393]; // 经过 360° 的珊瑚色平滑过渡到琥珀。
function interpolate(stops: number[], position: number) {
  const i = Math.floor(position);
  return stops[i] + ((stops[i + 1] ?? stops[i]) - stops[i]) * (position - i);
}

// 每个实例复用同一批种子。增减强度只改变可见度，不重新随机排列粒子。
function seedParticles() {
  let seed = 37;
  const random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  return Array.from({ length: 220 }, () => ({
    x: random(), y: random() * 2 - 1, phase: random() * Math.PI * 2,
    speed: .35 + random(), size: random() ** 3, rank: random(), tint: random(),
  }));
}
const particles = /* @__PURE__ */ seedParticles();

function paint(ctx: CanvasRenderingContext2D, width: number, end: number, level: number,
  travel: number, time: number, momentum: number) {
  const power = level / 3;
  const hue = interpolate(hues, level);
  const boost = Math.abs(momentum);
  const color = (h: number, light: number, saturation = 98) => 'hsl(' + h.toFixed(1) + ' ' + saturation + '% ' + light + '%)';
  const tip = Math.max(1, end - 14);
  // 粒子和底色共用连续强度。先铺满整幅底图，交给滑块裁切，快拖时不会露出黑边。
  const tail = interpolate(tailHues, level);
  const base = ctx.createLinearGradient(0, 0, tip, 0);
  base.addColorStop(0, color(tail, 21 + 14 * power, 78));
  base.addColorStop(.65, color((tail + hue) / 2, 27 + 17 * power, 84));
  base.addColorStop(1, color(hue, 30 + 16 * power, 91));
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, 24);
  if (end <= 15) return;

  const glow = (x: number, y: number, rx: number, ry: number, tint: number, opacity: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, color(tint, 66));
    gradient.addColorStop(.35, color(tint, 51));
    gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.globalAlpha = opacity;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  };
  // 光晕与实心亮点分层，避免给整条轨道加模糊滤镜。
  ctx.globalCompositeOperation = 'screen';
  glow(tip, 12, Math.min(tip, 32 + 37 * power), 17, hue - 8, .34 + .17 * power + .1 * boost);
  glow(tip, 12, 18 + 14 * boost, 11, hue + 7, .68 + .22 * boost);

  for (const p of particles) {
    const x = ((p.x * width + travel * p.speed) % width + width) % width;
    if (x > end) continue;
    const near = clamp(x / tip);
    const density = clamp((.35 + .48 * power + .2 * near - p.rank) * 7);
    if (!density) continue;
    const y = 12 + p.y * (10 - 2 * near) + 1.25 * Math.sin(time * p.speed + p.phase);
    const shimmer = .78 + .22 * Math.sin(time * 2.2 * p.speed + p.phase);
    const alpha = density * shimmer * clamp(x / 10);
    const radius = .37 + (.68 + .38 * power) * p.size;
    const tint = hue - (1 - near) * 30 + (p.tint - .5) * 54;
    if (p.size > .48) glow(x, y, 5.5 * radius, 4 * radius, tint, alpha * .42);
    const intensity = alpha * (.68 + .22 * near + .1 * boost);
    ctx.fillStyle = color(tint, p.size > .54 ? 91 : 62 + 23 * p.tint);
    if (p.size > .28 && boost > .03) {
      ctx.globalAlpha = intensity * .6;
      ctx.fillRect(x, y - .35, -momentum * (2 + 6 * p.speed), .7);
    }
    ctx.globalAlpha = intensity;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function EffortParticles({ stops }: { stops: number[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const context = canvas.getContext('2d');
    if (!context) return;
    const ctx = context;
    const fill = canvas.parentElement!, track = fill.parentElement!;
    const slider = track.closest<HTMLElement>('[role="slider"]')!;
    const media = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
    let visible = false, reduced = false;
    let width = 0, end = 0, lastEnd = 0, level = 0, momentum = 0;
    let frame = 0, last = 0, travel = 0, seconds = 0;
    let levels = canvas.dataset.stops!.split(',').map(Number);

    function draw(now: number) {
      const dt = Math.max(0, Math.min((now - last) / 1000, .05));
      last = now;
      const position = clamp((end - 12) / (width - 24));
      const target = interpolate(levels, position * (levels.length - 1));
      // 使用实际填充宽度，拖动和松手吸附期间连续插值。方向反转时保留粒子位置。
      level += (target - level) * (frame ? 1 - Math.exp(-dt * 17) : 1);
      const speed = Math.min(1, Math.max(-1, (end - lastEnd) / Math.max(1, dt * 290)));
      momentum += (speed - momentum) * (1 - Math.exp(-dt * (speed ? 22 : 7)));
      lastEnd = end;
      seconds += dt;
      travel += dt * (5 + level * 4 + momentum * 72);
      paint(ctx, width, end, level, travel, seconds, momentum);
      frame = reduced || end <= 15 ? 0 : requestAnimationFrame(draw);
    }

    function sync() {
      reduced = media.matches || !!canvas.closest('[data-motion="reduced"]') || slider.getAttribute('aria-disabled') === 'true';
      if (!visible || document.hidden || reduced || width <= 24 || end <= 15) {
        cancelAnimationFrame(frame);
        frame = 0;
        momentum = 0;
        if (!visible || document.hidden || width <= 24) return;
      }
      if (!frame) {
        lastEnd = end;
        last = performance.now();
        draw(last);
      }
    }

    const size = new ResizeObserver(entries => {
      for (const entry of entries) {
        if (entry.target === fill) end = entry.contentRect.width;
        else {
          width = entry.contentRect.width + 24;
          canvas.width = Math.ceil(width * 3);
          canvas.style.width = width + 'px';
          ctx.setTransform(3, 0, 0, 3, 0, 0);
        }
      }
      sync();
    });
    const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    const settings = new MutationObserver(() => {
      levels = canvas.dataset.stops!.split(',').map(Number);
      sync();
    });
    settings.observe(canvas, { attributes: true, attributeFilter: ['data-stops'] });
    for (let node: Element | null = slider; node; node = node.parentElement) {
      settings.observe(node, { attributes: true, attributeFilter: ['data-motion', 'aria-disabled'] });
    }
    view.observe(slider);
    size.observe(track);
    size.observe(fill);
    document.addEventListener('visibilitychange', sync);
    media.addEventListener('change', sync);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      view.disconnect();
      settings.disconnect();
      document.removeEventListener('visibilitychange', sync);
      media.removeEventListener('change', sync);
    };
  }, []);
  return <canvas ref={ref} data-stops={stops.join(',')} className="limi-effort-particles" height={72} aria-hidden="true"/>;
}
