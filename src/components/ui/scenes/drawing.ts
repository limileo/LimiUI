export type Frame = { time: number; strength: number; x: number; y: number; ink: string; paper: string };
export type Context = CanvasRenderingContext2D;
export type Point = { x: number; y: number; hidden?: boolean };
export const tau = 2 * Math.PI;
export const unit = (v: number) => Math.min(1, Math.max(0, v));
export const limit = (v: number, min: number, max: number, fallback: number) =>
  Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;

export function disc(ctx: Context, x: number, y: number, r: number, color: string, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, tau);
  ctx.fillStyle = color;
  ctx.fill();
}

export function ring(ctx: Context, x: number, y: number, r: number, color: string, alpha: number, width = 1) {
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, tau);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

// 同一深度的粒子合并绘制，避免逐点设置画布状态。
export function dots(ctx: Context, color: string) {
  const paths = Array.from({ length: 12 }, () => new Path2D());
  return {
    add(x: number, y: number, radius: number, alpha: number) {
      const i = Math.round(unit(alpha) * paths.length);
      if (!i) return;
      const path = paths[i - 1];
      path.moveTo(x + radius, y);
      path.arc(x, y, radius, 0, tau);
    },
    fill() {
      ctx.fillStyle = color;
      paths.forEach((path, i) => {
        ctx.globalAlpha = (i + 1) / paths.length;
        ctx.fill(path);
      });
      ctx.globalAlpha = 1;
    },
  };
}

// 朝运动方向逐渐加深，遮挡时断开路径，不跨过球体背面连线。
export function trace(ctx: Context, points: Point[], ink: string, width: number, alpha: number, progress?: number) {
  const steps = points.length - 1;
  const head = (progress ?? 1) * steps;
  const tail = progress === undefined ? 0 : Math.max(0, head - steps * .34);
  const end = Math.min(steps, head);
  if (tail >= end) return;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = width;
  ctx.strokeStyle = ink;
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  let connected = false;
  for (let i = Math.floor(tail); i <= end; i++) {
    const p = points[i];
    if (p.hidden) { connected = false; continue; }
    if (connected) ctx.lineTo(p.x, p.y);
    else ctx.moveTo(p.x, p.y);
    connected = true;
  }
  if (progress === undefined) {
    ctx.stroke();
    return;
  }
  const p = points[Math.floor(end)], q = points[Math.ceil(end)];
  const x = p.x + (q.x - p.x) * (end % 1);
  const y = p.y + (q.y - p.y) * (end % 1);
  if (connected && !q.hidden) ctx.lineTo(x, y);
  const start = points[Math.floor(tail)];
  const gradient = ctx.createLinearGradient(start.x, start.y, x, y);
  gradient.addColorStop(0, 'transparent');
  gradient.addColorStop(1, ink);
  ctx.strokeStyle = gradient;
  ctx.stroke();
  if (!p.hidden && !q.hidden && head < steps) disc(ctx, x, y, width * 1.24, ink, alpha);
}
