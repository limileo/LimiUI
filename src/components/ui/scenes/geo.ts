import { landLatitudeBands, landLongitudeColumns, landRings } from './globe-land';

export type Vector = readonly [x: number, y: number, z: number];
const radians = Math.PI / 180;
const landBands = new Map(landRings.map(([index, ...intervals]) => [index, intervals]));

export function unitPoint(latitude: number, longitude: number): Vector {
  const phi = latitude * radians;
  const theta = longitude * radians;
  const ring = Math.cos(phi);
  return [ring * Math.sin(theta), Math.sin(phi), ring * Math.cos(theta)];
}

// 使用等距采样绘制陆地点阵。每个场景按实际半径控制环数。
export function landPoints(rings: number) {
  const points: number[] = [];
  const phase = 0.4;

  for (let ring = 0; ring < rings; ring++) {
    const latitudeFraction = (ring + 0.5) / rings;
    const intervals = landBands.get(Math.floor(latitudeFraction * landLatitudeBands));
    if (!intervals) continue;

    const latitude = latitudeFraction * 180 - 90;
    const ringSize = Math.round(2 * rings * Math.cos(latitude * radians));
    const columnScale = ringSize / landLongitudeColumns;
    for (let interval = 0; interval < intervals.length; interval += 2) {
      const first = Math.ceil(intervals[interval] * columnScale - phase);
      const end = Math.ceil(intervals[interval + 1] * columnScale - phase);
      for (let column = first; column < end; column++) {
        const longitude = (column + phase) * 360 / ringSize - 180;
        points.push(...unitPoint(latitude, longitude));
      }
    }
  }

  return new Float32Array(points);
}

export function buildArc(from: Vector, to: Vector, height: number): Vector[] {
  const dot = from[0] * to[0] + from[1] * to[1] + from[2] * to[2];
  const angle = Math.acos(Math.max(-1, Math.min(1, dot)));
  // 对跖点的最短路径不唯一。选取一个与起点正交的切线，避免除以零。
  const axis = Math.hypot(from[0], from[2]);
  const sine = Math.sin(angle);
  const tangent: Vector = Math.abs(sine) < 1e-8
    ? (axis < 1e-8 ? [1, 0, 0] : [from[2] / axis, 0, -from[0] / axis])
    : [
      (to[0] - from[0] * dot) / sine,
      (to[1] - from[1] * dot) / sine,
      (to[2] - from[2] * dot) / sine,
    ];

  return Array.from({ length: 91 }, (_, step) => {
    const fraction = step / 90;
    const lift = 1 + height * Math.sin(Math.PI * fraction) ** 1.12;
    const a = lift * Math.cos(angle * fraction);
    const b = lift * Math.sin(angle * fraction);
    return [from[0] * a + tangent[0] * b, from[1] * a + tangent[1] * b, from[2] * a + tangent[2] * b];
  });
}
