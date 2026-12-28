import type { GlobeRoute } from '../scenes';
import { disc, dots, limit, ring, tau, trace, unit, type Context, type Frame, type Point } from './drawing';
import { globe } from './globe';

export type SceneOptions =
  | { kind: 'globe'; variant: 'horizon' | 'sphere'; longitude: number; routes?: readonly GlobeRoute[] }
  | { kind: 'wave'; amplitude: number }
  | { kind: 'orbit'; rings: number }
  | { kind: 'flow'; lanes: number };

export function createRenderer(ctx: Context, w: number, h: number, options: SceneOptions) {
  switch (options.kind) {
    case 'globe': return globe(ctx, w, h, options.variant === 'sphere', options.longitude, options.routes);
    case 'wave': return wave(ctx, w, h);
    case 'orbit': return orbit(ctx, w, h, Math.round(limit(options.rings, 1, 6, 4)));
    case 'flow': return flow(ctx, w, h, Math.round(limit(options.lanes, 2, 13, 7)));
  }
}

function wave(ctx: Context, w: number, h: number) {
  const columns = Math.min(232, Math.ceil(w / 4.6));
  const rows = Math.min(78, Math.ceil(h / 4.3));
  return ({ time, x, y, ink, strength }: Frame) => {
    const field = dots(ctx, ink);
    const phase = time * .65;
    for (let j = 0; j <= rows; j++) {
      const v = j / rows;
      const depth = .76 + .48 * v;
      const crest = Math.cos(v * 4.8 - phase * .64);
      const across = .5 + .32 * Math.sin(phase * .54 + v * 3.6) + x * .16;
      for (let i = 0; i <= columns; i++) {
        const u = .5 + (i / columns - .5) * depth;
        if (u <= 0 || u >= 1) continue;
        const a = Math.sin(u * 8.7 + v * 3.2 - phase);
        const b = Math.cos(u * 6.2 - v * 5.1 + phase * .72);
        const lift = Math.exp(-((u - across) ** 2) * 24);
        const offset = .14*a + .105*b + .075*crest - .13*lift + y * lift * .16;
        // 靠近画布上下沿时平滑减小位移，避免大振幅下波峰被切平。
        const dy = (v - .5) * .39 + strength * (offset + .035);
        const py = h * (.5 + .453 * Math.tanh(dy / .44));
        const edge = unit(Math.min(u, 1-u) * 9) * unit(Math.min(v, 1-v) * 8);
        const alpha = edge * (.22 + v * .41 - a * .11);
        field.add(u*w, py, (.57 + v * .50) * Math.min(1.22, w/560 + .32), alpha);
      }
    }
    field.fill();
  };
}

function orbit(ctx: Context, w: number, h: number, count: number) {
  const cx = w / 2, cy = h / 2, s = Math.min(w / 1.55, h);
  const radius = s * .173;
  const samples = Math.round(limit(radius * 1.3, 34, 104, 50));
  const tilts = [-.38, .53, -.98, .08, .95, -.69];
  return ({ time, x, y, ink, paper }: Frame) => {
    const tracks = Array.from({ length: count }, (_, i) => {
      const theta = tilts[i] + .11 * Math.sin(time * .27 + i) + .24 * x;
      const co = Math.cos(theta), si = Math.sin(theta);
      const a = [.69, .568, .46, .475, .384, .33][i] * s;
      const b = a * (.22 + .105 * Math.sin(time * .36 + i * 2.5) + y * .095);
      function at(t: number) {
        const u = a * Math.cos(t), v = b * Math.sin(t);
        return { x: cx + u * co - v * si, y: cy + u * si + v * co };
      }
      const angle = (time * (.49 + i * .135) + .68 + i * 2.4) % tau;
      return { a, b, theta, at, angle };
    });

    function drawTracks(front: boolean) {
      for (const [i, track] of tracks.entries()) {
        const { a, b, theta, at, angle } = track;
        const start = front ? 0 : Math.PI;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(theta);
        ctx.beginPath();
        ctx.ellipse(0, 0, a, b, 0, start, start + Math.PI);
        ctx.strokeStyle = ink;
        ctx.lineWidth = .8;
        ctx.globalAlpha = front ? .42 : .22;
        if (i === 2) ctx.setLineDash([1.25, 3.5]);
        ctx.stroke();
        ctx.restore();
        const trail = Array.from({length: 36}, (_, k) => {
          const t = angle - (35 - k) * .034;
          return { ...at(t), hidden: (Math.sin(t) > 0) !== front };
        });
        trace(ctx, trail, ink, 1.3, front ? .95 : .53, 1);
        if ((angle < Math.PI) !== front) continue;
        const p = at(angle);
        const r = Math.max(2.4, Math.min(5.25, s * .016)) * (front ? 1 : .8);
        disc(ctx, p.x, p.y, r + 1.5, paper);
        disc(ctx, p.x, p.y, r, ink, front ? .96 : .7);
        if (i === 0) ring(ctx, p.x, p.y, r + 3.4, ink, .31, .8);
      }
    }

    drawTracks(false);
    // 球体的采样行随纬度收窄，点的半径和明暗同时由球面法线控制。
    disc(ctx, cx, cy, radius, paper);
    disc(ctx, cx, cy, radius, ink, .05);
    const cloud = dots(ctx, ink);
    const turn = time * .32 + x * .7;
    const tilt = -.42 + y * .35;
    const sinTilt = Math.sin(tilt), cosTilt = Math.cos(tilt);
    const size = Math.max(.65, radius / samples);
    for (let j = 0; j < samples; j++) {
      const lat = Math.PI * ((j + .5) / samples - .5);
      const row = Math.cos(lat), py = Math.sin(lat);
      const n = Math.round(row * samples * 2);
      for (let i = 0; i < n; i++) {
        const phi = tau * i / n + turn + lat * .58;
        const px = row * Math.sin(phi), pz = row * Math.cos(phi);
        const z = pz * cosTilt - py * sinTilt;
        if (z < 0) continue;
        const dy = py * cosTilt + pz * sinTilt;
        const shade = unit(.72 + px * .41 + dy * .62 - z * .23);
        cloud.add(cx + radius * px, cy + radius * dy, size * (.65 + .94 * shade), .26 + .73 * shade);
      }
    }
    cloud.fill();
    ring(ctx, cx, cy, radius + .45, ink, .23, .8);
    drawTracks(true);
  };
}

function flow(ctx: Context, w: number, h: number, lanes: number) {
  const s = Math.min(w / 1.55, h), cx = w / 2, cy = h / 2;
  const side = Math.max(20, Math.min(s * .224, 72));
  const gap = Math.min(h * .7 / (lanes - 1), s * .156);
  const field = dotsForGrid(w, h);
  const channels = Array.from({ length: lanes }, (_, i) => {
    const v = i - (lanes - 1) / 2;
    return { start: gap * v, end: v / lanes * side * .72, phase: (i * .618 + .18) % 1 };
  });

  return ({ time, x, y, ink, paper }: Frame) => {
    ctx.fillStyle = ink;
    ctx.globalAlpha = .12;
    ctx.fill(field);
    const hubX = cx + x * w * .055, hubY = cy + y * h * .085;
    for (const sign of [-1, 1]) {
      for (const { start, end, phase } of channels) {
        const x1 = cx + sign * w * .418, x2 = hubX + sign * side * .5;
        const y1 = cy + start, y2 = hubY + end;
        const route: Point[] = [];
        for (let j = 0; j <= 80; j++) {
          const u = sign < 0 ? j / 80 : 1 - j / 80;
          // 两端留出直线段，让信号垂直穿过接口边缘。
          const t = unit((u - .15) / .7);
          const curve = t*t*t * (10 + t * (6*t - 15));
          route.push({ x: x1 + (x2 - x1) * u, y: y1 + (y2 - y1) * curve });
        }
        const progress = (time / 3.65 + phase + (sign > 0 ? .52 : 0)) % 1;
        trace(ctx, route, ink, .9, .23);
        trace(ctx, route, ink, 1.55, .95, progress * 1.34);
        const strength = Math.max(0, 1 - Math.abs(progress - (sign < 0 ? .06 : .75)) * 7);
        disc(ctx, x1, y1, 3, paper);
        ring(ctx, x1, y1, 2.8, ink, .58 + strength * .42, 1);
        disc(ctx, x1, y1, 2, ink, strength);
        if (strength > 0) ring(ctx, x1, y1, 7.5 - strength * 3, ink, strength * .32);
      }
    }
    // 将中心节点画在束线上方，内部为三层等距平面。
    ctx.translate(hubX, hubY);
    ctx.scale(side / 48, side / 48);
    for (const d of [30, 27, 24]) {
      ctx.beginPath();
      ctx.roundRect(-d, -d, 2*d, 2*d, d - 12);
      ctx.globalAlpha = 1;
      ctx.fillStyle = d === 24 ? ink : paper;
      ctx.fill();
      if (d !== 24) {
        ctx.globalAlpha = d === 30 ? .11 : .22;
        ctx.lineWidth = .8;
        ctx.strokeStyle = ink;
        ctx.stroke();
      }
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = paper;
    ctx.lineWidth = 1.85;
    const breathe = .68 * Math.sin(time * 2.2);
    for (let j = 0; j < 3; j++) {
      const dy = (j - 1) * (5.6 + breathe);
      ctx.beginPath();
      ctx.moveTo(-11, dy);
      ctx.lineTo(0, dy+5.35);
      ctx.lineTo(11, dy);
      if (!j) {
        ctx.lineTo(0, dy-5.35);
        ctx.closePath();
      }
      ctx.stroke();
    }
  };
}

function dotsForGrid(w: number, h: number) {
  const path = new Path2D();
  const step = Math.max(12, w / 50, h / 36);
  for (let i = -Math.floor(w / 2 / step); i <= w / 2 / step; i++) {
    for (let j = -Math.floor(h / 2 / step); j <= h / 2 / step; j++) {
      const radius = .85 * unit((1 - Math.hypot(2*i*step/w, 2*j*step/h)) * 3);
      if (!radius) continue;
      const x = w/2 + i*step, y = h/2 + j*step;
      path.moveTo(x + radius, y);
      path.arc(x, y, radius, 0, tau);
    }
  }
  return path;
}
