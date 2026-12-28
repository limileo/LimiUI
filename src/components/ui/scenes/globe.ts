import type { GlobeRoute } from '../scenes';
import { buildArc, landPoints, unitPoint } from './geo';
import { disc, dots, limit, ring, tau, trace, unit, type Context, type Frame } from './drawing';

const shanghai = [31.23, 121.47] as const;
const london = [51.51, -.13] as const;
const delhi = [28.61, 77.21] as const;
const tokyo = [35.68, 139.69] as const;
const seattle = [47.61, -122.33] as const;
const singapore = [1.35, 103.82] as const;
const routes: readonly GlobeRoute[] = [
  { from: london, to: shanghai }, { from: shanghai, to: delhi },
  { from: tokyo, to: seattle }, { from: singapore, to: tokyo },
  { from: delhi, to: [25.2, 55.27] }, { from: [37.57, 126.98], to: shanghai },
  { from: singapore, to: [-33.87, 151.21] }, { from: london, to: [40.71, -74.01] },
  { from: seattle, to: [40.71, -74.01] }, { from: [-23.55, -46.63], to: london },
  { from: [40.71, -74.01], to: [-23.55, -46.63] }, { from: [25.2, 55.27], to: london },
  { from: [37.77, -122.42], to: [21.31, -157.86] }, { from: tokyo, to: [21.31, -157.86] },
];

const deg = tau / 360;
function valid([lat, lon]: readonly number[]) { return Math.abs(lat) <= 90 && Math.abs(lon) <= 180; }

export function globe(ctx: Context, w: number, h: number, full: boolean, longitude: number, paths = routes) {
  const r = full ? Math.min(w, h) * .398 : Math.max(w * .544, h * .86);
  // 限制航线的最高点，给顶端留出呼吸空间，包括横幅和窄卡片。
  const maxLift = full ? .206 : Math.min(.2, h * .129 / r);
  const cx = w / 2, cy = full ? h / 2 : r + h * .18;
  const land = landPoints(Math.round(limit(Math.PI * r / (full ? 3.48 : 4.25), 56, 320, 120)));
  const pins = new Map<string, ReturnType<typeof unitPoint>>();
  const arcs = paths.slice(0, 48).flatMap(({ from, to }, i) => {
    if (!valid(from) || !valid(to)) return [];
    const a = unitPoint(...from), b = unitPoint(...to);
    const chord = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    if (chord < .0001) return [];
    pins.set(String(from), a);
    pins.set(String(to), b);
    return [{ points: buildArc(a, b, Math.min(maxLift, chord * .177)), offset: (i * .38197 + .46) % 1 }];
  });

  return ({ time, x, y, ink, paper }: Frame) => {
    const lon = (limit(longitude, -180, 180, 102) + time * 2.2 + x * 22) * deg;
    const lat = ((full ? 18 : -8) - y * 9) * deg;
    const sn = Math.sin(lon), cs = Math.cos(lon), sl = Math.sin(lat), cl = Math.cos(lat);
    const project = (a: number, b: number, c: number) => {
      const z = a * sn + c * cs, u = a * cs - c * sn, v = b * cl - z * sl;
      return { x: cx + u * r, y: cy - v * r, hidden: b * sl + z * cl < 0 && u*u + v*v < 1 };
    };

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, tau);
    ctx.fillStyle = paper;
    ctx.fill();
    const wash = ctx.createRadialGradient(cx - .34*r, cy - .75*r, 0, cx, cy, r * 1.12);
    wash.addColorStop(0, 'transparent');
    wash.addColorStop(.69, ink);
    wash.addColorStop(1, ink);
    ctx.globalAlpha = .075;
    ctx.fillStyle = wash;
    ctx.fill();
    ring(ctx, cx, cy, r, ink, .1, .75);

    const mesh = dots(ctx, ink);
    const size = full ? .79 : .85;
    for (let i = 0; i < land.length; i += 3) {
      const a = land[i], b = land[i+1], c = land[i+2];
      const forward = a * sn + c * cs;
      const depth = b * sl + forward * cl;
      if (depth < .12) continue;
      const py = cy - (b * cl - forward * sl) * r;
      if (py < -1 || py > h + 1) continue;
      const px = cx + (a * cs - c * sn) * r;
      if (px < -1 || px > w + 1) continue;
      const t = unit((depth - .12) / .58);
      mesh.add(px, py, size * (.72 + .28 * t), .08 + t * .46);
    }
    mesh.fill();
    for (const arc of arcs) {
      const points = arc.points.map(p => project(...p));
      const phase = (time / 5.4 + arc.offset) % 1;
      trace(ctx, points, ink, .85, .23);
      trace(ctx, points, ink, 1.23, .94, phase * 1.34);
      const end = points[points.length - 1];
      if (phase > .746 && !end.hidden) {
        const t = (phase - .746) / .254;
        ring(ctx, end.x, end.y, 3 + 10*t, ink, .6 * (1-t));
      }
    }
    for (const pin of pins.values()) {
      const p = project(...pin);
      if (p.hidden) continue;
      const radius = full ? 2.2 : 2.95;
      disc(ctx, p.x, p.y, radius + 1.25, paper);
      disc(ctx, p.x, p.y, radius, ink, .87);
    }
    if (!full) {
      const fade = ctx.createLinearGradient(0, h * .74, 0, h);
      fade.addColorStop(0, 'transparent');
      fade.addColorStop(1, ink);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 1;
      ctx.fillStyle = fade;
      ctx.fillRect(0, h * .74, w, h);
    }
  };
}
