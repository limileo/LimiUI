'use client';

import { useLimiLocale } from './locale';
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';

export type ChartValue = { label: string; value: number; color?: string };
export type ChartSeries = { name: string; values: readonly number[]; color?: string; dashed?: boolean };
type Base = {
  label: string;
  className?: string;
  formatValue?: (value: number) => string;
  onSelect?: (index: number) => void;
};
export type CartesianChartProps = Base & {
  labels: readonly string[];
  series: readonly ChartSeries[];
  height?: number;
};
export type BarChartProps = CartesianChartProps & { stacked?: boolean };
export type ScatterChartProps = Base & {
  points: readonly { x: number; y: number; label: string; color?: string }[];
  xLabel: string;
  yLabel: string;
  height?: number;
};
export type CategoryChartProps = Base & { data: readonly ChartValue[] };
export type DonutChartProps = CategoryChartProps & { centerLabel?: string; innerRadius?: number };
export type RadarChartProps = CategoryChartProps & { max?: number; color?: string };
export type HeatmapProps = Base & {
  columns: readonly string[];
  rows: readonly { label: string; values: readonly number[] }[];
  color?: string;
};
export type SparklineProps = Pick<Base, 'label' | 'className'> & {
  values: readonly number[];
  color?: string;
  height?: number;
};

const hues = ['indigo', 'jade', 'amber', 'rose', 'sky', 'violet'];
const hue = (i: number) => 'var(--limi-chart-' + hues[i % hues.length] + ')';
const ink = (d: { color?: string }, i: number) => d.color || hue(i);
const number = (n: number) => n.toLocaleString('zh-CN', { maximumFractionDigits: 2 });
const compactEN = (n: number) => n.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 2 });
const compactZH = (n: number) => (Math.abs(n) >= 10000 ? number(n / 10000) + '万' : number(n));
const percent = (n: number) => +(n * 100).toFixed(1) + '%';
const clamp = (x: number, end: number) => Math.max(0, Math.min(end, x));
const classes = (kind: string, custom = '') => 'limi-chart limi-' + kind + ' ' + custom;
const valid = (items: readonly ChartValue[]) =>
  items.length > 0 && items.every((item) => Number.isFinite(item.value) && item.value >= 0);
function Missing({ label }: { label: string }) {
  const { t } = useLimiLocale();
  return (
    <div className="limi-chart limi-chart-empty" role="status" aria-label={label}>
      {t('暂无可展示的数据')}
    </div>
  );
}

function usePlot(ready: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(480);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const update = () => setWidth(Math.max(1, node.clientWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [ready]);
  return { ref, width };
}

// 一个焦点遍历整张图，触摸或键盘定位后可以继续读数。
function useCursor(
  label: string,
  count: number,
  onSelect?: Base['onSelect'],
  { across = 1, down = -1, retain = false } = {},
) {
  const [point, setPoint] = useState(0);
  const [visible, show] = useState(false);
  const index = clamp(point, count - 1);
  const active = visible ? index : undefined;
  function move(next?: number) {
    setPoint(next ?? 0);
    show(next != null);
  }
  // 淡出中的读数保留最后一格，避免先跳回第一天。
  const hide = () => retain ? show(false) : move(undefined);
  const bind = (text: string) => ({
    role: 'slider',
    tabIndex: 0,
    'aria-label': label,
    'aria-valuemin': 1,
    'aria-valuemax': count,
    'aria-valuenow': index + 1,
    'aria-valuetext': text,
    onBlur: hide,
    onFocus: () => show(true),
    onPointerLeave: (e: React.PointerEvent) => {
      if (e.pointerType === 'mouse') hide();
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      const keys: Record<string, number> = {
        ArrowLeft: index - across,
        ArrowRight: index + across,
        ArrowUp: index - down,
        ArrowDown: index + down,
        Home: 0,
        End: count - 1,
      };
      if (Object.prototype.hasOwnProperty.call(keys, e.key)) {
        e.preventDefault();
        move(clamp(keys[e.key], count - 1));
      } else if (e.key === 'Escape') hide();
      else if (onSelect && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onSelect(index);
      }
    },
  });
  return { active, index, move, bind };
}
// 柱形以零线为起点，只有远离零线的一端带圆角。整根堆叠柱共用同一条轮廓。
function barOutline(left: number, width: number, base: number, end: number, radius: number) {
  if (end === base) return '';
  const right = left + width;
  const r = Math.min(radius, width / 3, Math.abs(base - end));
  const shoulder = end + Math.sign(base - end) * r;
  return (
    `M${left} ${base}V${shoulder}Q${left} ${end} ${left + r} ${end}` +
    `H${right - r}Q${right} ${end} ${right} ${shoulder}V${base}Z`
  );
}

const barTipGap = 12;
const minBarTipWidth = 100;
function barTipStyle(center: number, group: number, width: number): CSSProperties {
  const right = center < width / 2;
  const inset = (right ? center : width - center) + group / 2 + barTipGap;
  return {
    [right ? 'left' : 'right']: inset,
    maxWidth: width - inset,
    top: '50%',
    transform: 'translateY(-50%)',
  };
}

function Tooltip({ x, y, children, align }: { align?: number; x: number; y: number; children: ReactNode }) {
  return (
    <div
      aria-hidden
      className="limi-chart-tip squircle"
      style={{
        left:
          align != null
            ? 'calc(50% - ' + align * 152 + 'px)'
            : 'clamp(0px, calc(' + x + '% - 76px), max(0px, 100% - 152px))',
        ...(y > 48 ? { bottom: 100 - y + '%' } : { top: y + '%' }),
        transform: 'translateY(' + (y > 48 ? '-12px' : '12px') + ')',
      }}
    >
      {children}
    </div>
  );
}
function curve(values: readonly number[], x: (i: number) => number, y: (n: number) => number) {
  // 相邻斜率变号时保持水平切线，避免在峰谷处超出实际范围。
  function slope(i: number) {
    const a = values[i] - values[i - 1],
      b = values[i + 1] - values[i];
    return a * b > 0 ? (2 * a * b) / (a + b) : 0;
  }
  return values
    .map((v, i) => {
      if (!i) return 'M' + x(0) + ' ' + y(v);
      const dx = (x(i) - x(i - 1)) / 3;
      return (
        'C' +
        [x(i - 1) + dx, y(values[i - 1] + slope(i - 1) / 3), x(i) - dx, y(v - slope(i) / 3), x(i), y(v)].join(
          ' ',
        )
      );
    })
    .join('');
}
function Fill({ id, color }: { id: string; color: string }) {
  return (
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor={color} stopOpacity=".23" />
        <stop offset="1" stopColor={color} stopOpacity=".015" />
      </linearGradient>
    </defs>
  );
}
function domain(values: readonly number[]) {
  const low = Math.min(0, ...values),
    high = Math.max(0, ...values);
  const raw = (high - low || 4) / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((n) => n * power >= raw) ?? 10) * power;
  const min = Math.floor(low / step) * step;
  const max = Math.ceil(high / step) * step || (min < 0 ? 0 : 4 * step);
  const ticks = Array.from(
    { length: Math.round((max - min) / step) + 1 },
    (_, i) => +(min + i * step).toPrecision(9),
  );
  return { min, max, ticks };
}
function Cartesian({
  label,
  labels,
  series,
  height = 198,
  className,
  formatValue = number,
  onSelect,
  kind,
  stacked,
  scatter,
}: BarChartProps & { kind: 'area' | 'line' | 'bar' | 'scatter'; scatter?: ScatterChartProps }) {
  const { locale, t } = useLimiLocale();
  const uid = useId().replace(/:/g, '');
  const n = labels.length;
  const cursor = useCursor(label, n, onSelect);
  const [hidden, setHidden] = useState<string[]>([]);
  const all = series.map((s, i) => ({ ...s, color: ink(s, i) }));
  const shown = all.filter((s) => !hidden.includes(s.name));
  const rows = shown.length ? shown : all;
  const bars = kind === 'bar';
  const curveReadout = kind === 'line' || kind === 'area';
  const data = rows.flatMap((s) => s.values);
  const dots = scatter?.points;
  const ready =
    n > 0 &&
    rows.length > 0 &&
    rows.every((s) => s.values.length === n) &&
    data.every(Number.isFinite) &&
    !dots?.some((d) => !Number.isFinite(d.x)) &&
    !(stacked && data.some((d) => d < 0));
  const { ref, width } = usePlot(ready);
  if (!ready) return <Missing label={label} />;
  const totals = stacked ? labels.map((_, i) => rows.reduce((sum, s) => sum + s.values[i], 0)) : undefined;
  const { min, max, ticks } = domain(totals ?? data);
  const h = Math.max(84, height);
  const xRange = dots && domain(dots.map((p) => p.x));
  const x = (i: number) =>
    dots && xRange
      ? ((dots[i].x - xRange.min) / (xRange.max - xRange.min)) * width
      : bars || n === 1
        ? ((i + 0.5) * width) / n
        : (i * width) / (n - 1);
  const y = (v: number) => ((max - v) * h) / (max - min);
  const locate = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * width,
      py = ((e.clientY - rect.top) / rect.height) * h;
    if (dots) {
      const dist = (i: number) => Math.hypot(px - x(i), py - y(dots[i].y));
      return dots.reduce((best, _, i) => (dist(i) < dist(best) ? i : best), 0);
    }
    return clamp(bars ? Math.floor((px / width) * n) : Math.round((px / width) * (n - 1)), n - 1);
  };
  const { index, active } = cursor;
  const info = rows.map((s) => ({
    name: s.name,
    color: dots?.[index].color ?? s.color,
    value: formatValue(s.values[index]),
  }));
  if (scatter)
    info.unshift({
      name: scatter.xLabel,
      color: ink(scatter.points[index], 0),
      value: number(scatter.points[index].x),
    });
  if (totals && rows.length > 1)
    info.push({ name: t('可见合计'), color: 'var(--limi-fg-muted)', value: formatValue(totals[index]) });
  const compact = locale === 'en-US' ? compactEN : compactZH;
  const xLabels = xRange ? xRange.ticks.map(compact) : labels;
  const maxLabels = Math.max(2, Math.floor(width / 68));
  const count = Math.min(xLabels.length, maxLabels);
  const visibleTicks = new Set(
    Array.from({ length: count }, (_, i) => Math.round((i * (xLabels.length - 1)) / Math.max(1, count - 1))),
  );
  const gap = 3,
    group = Math.min((width / n) * 0.72, stacked ? 38 : 28 * rows.length);
  const barWidth = stacked
    ? group
    : (group - Math.min(gap, group / (2 * rows.length)) * (rows.length - 1)) / rows.length;
  const barLeft = (i: number, j: number) =>
    x(i) - group / 2 + (stacked || rows.length === 1 ? 0 : (j * (group - barWidth)) / (rows.length - 1));
  // 以最靠近中心的柱组判断可用空间，扫过不同类别时保持同一种读数布局。
  const centerColumn = bars ? x(Math.floor(n / 2)) : 0;
  const sideRoom = Math.max(centerColumn, width - centerColumn) - group / 2 - barTipGap;
  const inlineValues = bars && sideRoom < minBarTipWidth;
  const readout = !curveReadout && (active != null || inlineValues) && (
    <>
      <strong>{labels[index]}</strong>
      {info.map((item) => (
        <span key={item.name}>
          <i style={{ background: item.color }} />
          {item.name}
          <b>{item.value}</b>
        </span>
      ))}
    </>
  );
  return (
    <div className={classes('plot', className)} data-curve={curveReadout || undefined}>
      {(curveReadout || all.length > 1) && (
        <div className="limi-chart-key">
          {curveReadout && <strong aria-hidden>{labels[index]}</strong>}
          {all.map((s) => {
            const seriesIndex = rows.indexOf(s);
            const visible = seriesIndex !== -1;
            const entry = (
              <>
                <i style={{ background: s.color }} />
                <span>{s.name}</span>
                {curveReadout && (
                  <b aria-hidden>{visible ? info[seriesIndex].value : '—'}</b>
                )}
              </>
            );
            if (all.length === 1) return <span key={s.name} className="limi-chart-single">{entry}</span>;
            return (
              <button
                key={s.name}
                type="button"
                className="squircle"
                aria-pressed={visible}
                onClick={() => {
                  if (!visible) setHidden(hidden.filter((name) => name !== s.name));
                  else setHidden(rows.length === 1 ? [] : [...hidden, s.name]);
                }}
              >
                {entry}
              </button>
            );
          })}
        </div>
      )}
      {scatter && (
        <div className="limi-chart-key">
          {scatter.yLabel} ↑　{scatter.xLabel} →
        </div>
      )}
      <div
        className="limi-chart-body"
        style={{ paddingInlineStart: Math.max(34, ...ticks.map((v) => compact(v).length * 7 + 14)) }}
      >
        <div
          ref={ref}
          className="limi-chart-plot"
          style={{ height: h, cursor: onSelect ? 'pointer' : 'crosshair' }}
          {...cursor.bind([labels[index], ...info.map((item) => item.name + ' ' + item.value)].join(t('，')))}
          onPointerMove={(e) => cursor.move(locate(e))}
          onPointerDown={(e) => cursor.move(locate(e))}
          onClick={(e) => {
            const i = locate(e);
            cursor.move(i);
            onSelect?.(i);
          }}
        >
          {ticks.map((v) => (
            <div key={v} className="limi-chart-grid" aria-hidden style={{ top: y(v) }} data-zero={v === 0}>
              <span>{compact(v)}</span>
            </div>
          ))}
          {xLabels.map(
            (name, i) =>
              visibleTicks.has(i) && (
                <span
                  key={i}
                  aria-hidden
                  className="limi-chart-x"
                  style={{
                    left: xRange ? (i / (xLabels.length - 1)) * width : x(i),
                    transform:
                      !xRange && (n === 1 || (bars && width / n >= 50))
                        ? 'translateX(-50%)'
                        : i === 0
                          ? 'none'
                          : i === xLabels.length - 1
                            ? 'translateX(-100%)'
                            : 'translateX(-50%)',
                  }}
                >
                  {name}
                </span>
              ),
          )}
          <svg
            key={[label, n, ...rows.map((s) => s.name)].join('|')}
            width="100%"
            height={h}
            aria-hidden
            overflow="visible"
          >
            {bars && (
              <defs>
                <clipPath id={uid + 'bars'}>
                  {(totals ? [totals] : rows.map((s) => s.values)).map((values, j) => (
                    <path
                      key={j}
                      d={values
                        .map((v, i) => barOutline(barLeft(i, j), barWidth, y(0), y(v), stacked ? 2 : 4))
                        .join('')}
                    />
                  ))}
                </clipPath>
              </defs>
            )}
            {rows.map((s, j) => {
              const id = uid + 'fill' + j;
              if (bars)
                return (
                  <g key={s.name} fill={s.color} clipPath={'url(#' + uid + 'bars)'}>
                    {s.values.map((v, i) => {
                      const start = stacked ? rows.slice(0, j).reduce((sum, row) => sum + row.values[i], 0) : 0;
                      return (
                        <rect
                          key={i}
                          x={barLeft(i, j)}
                          y={y(start + Math.max(0, v))}
                          shapeRendering={stacked ? 'crispEdges' : undefined}
                          width={barWidth}
                          height={Math.abs(y(start + v) - y(start))}
                          opacity={active == null || active === i ? 1 : 0.55}
                        />
                      );
                    })}
                  </g>
                );
              if (dots)
                return dots.map((d, i) => (
                  <circle
                    key={i}
                    fill={d.color || hue(0)}
                    cx={x(i)}
                    cy={y(d.y)}
                    r={active === i ? 6 : 4.5}
                    opacity={active == null || active === i ? 0.9 : 0.45}
                  />
                ));
              const d = curve(s.values, x, y);
              return (
                <g key={s.name}>
                  {kind === 'area' && !s.dashed && (
                    <>
                      <Fill id={id} color={s.color} />
                      <path d={d + 'L' + x(n - 1) + ' ' + y(0) + 'H' + x(0) + 'Z'} fill={'url(#' + id + ')'} />
                    </>
                  )}
                  <path
                    d={d}
                    stroke={s.color}
                    strokeWidth={s.dashed ? 1.8 : 2.5}
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={s.dashed ? '5 5' : undefined}
                  />
                  {n === 1 && <circle cx={x(0)} cy={y(s.values[0])} r="4" fill={s.color} />}
                </g>
              );
            })}
            {active != null && !bars && (
              <g>
                <path
                  d={'M' + x(index) + ' 0V' + h}
                  stroke="var(--limi-fg-muted)"
                  strokeDasharray="3 4"
                  opacity=".55"
                />
                {rows.map((s) => (
                  <circle
                    key={s.name}
                    cx={x(index)}
                    cy={y(s.values[index])}
                    r="5"
                    stroke="var(--limi-surface)"
                    strokeWidth="2"
                    fill={dots?.[index].color || s.color}
                  />
                ))}
              </g>
            )}
          </svg>
          {readout && !inlineValues &&
            (bars ? (
              <div
                aria-hidden
                className="limi-chart-tip limi-bar-tip squircle"
                style={barTipStyle(x(index), group, width)}
              >
                {readout}
              </div>
            ) : (
              <Tooltip x={(x(index) / width) * 100} y={(y(rows[0].values[index]) / h) * 100}>
                {readout}
              </Tooltip>
            ))}
        </div>
      </div>
      {inlineValues && (
        <div aria-hidden className="limi-chart-tip limi-bar-readout squircle">
          {readout}
        </div>
      )}
    </div>
  );
}
export function LineChart(props: CartesianChartProps) {
  return <Cartesian {...props} kind="line" />;
}
export function AreaChart(props: CartesianChartProps) {
  return <Cartesian {...props} kind="area" />;
}
export function BarChart(props: BarChartProps) {
  return <Cartesian {...props} kind="bar" />;
}
export function ScatterChart(props: ScatterChartProps) {
  return (
    <Cartesian
      {...props}
      scatter={props}
      kind="scatter"
      labels={props.points.map((p) => p.label)}
      series={[{ name: props.yLabel, values: props.points.map((p) => p.y) }]}
    />
  );
}

export function Sparkline({ label, values, color = hue(0), height = 42, className }: SparklineProps) {
  const { t, locale } = useLimiLocale();
  const id = useId().replace(/:/g, '') + 'spark';
  if (!values.length || !values.every(Number.isFinite)) return <Missing label={label} />;
  const low = Math.min(...values),
    range = Math.max(...values) - low;
  const path =
    values.length === 1
      ? 'M0 21H120'
      : curve(
          values,
          (i) => (120 * i) / (values.length - 1),
          (v) => (range ? 38 - ((v - low) / range) * 34 : 21),
        );
  return (
    <svg
      className={classes('sparkline', className)}
      width="100%"
      height={height}
      viewBox="0 0 120 44"
      preserveAspectRatio="none"
      role="img"
      aria-label={label + t('，') + values.map(number).join(locale === 'en-US' ? ', ' : '、')}
    >
      <Fill id={id} color={color} />
      <path d={path + 'V44H0Z'} fill={'url(#' + id + ')'} />
      <path d={path} fill="none" stroke={color} strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function DonutChart({
  label,
  data,
  centerLabel: centerLabelProp,
  innerRadius = 0.74,
  onSelect,
  formatValue: valueFormatter,
  className,
}: DonutChartProps) {
  const { t, locale } = useLimiLocale();
  const formatValue = valueFormatter ?? (locale === 'en-US' ? compactEN : compactZH);
  const centerLabel = centerLabelProp ?? t('合计');
  const [hover, setHover] = useState<number>();
  const [selected, setSelected] = useState<number>();
  const total = data.reduce((sum, d) => sum + d.value, 0);
  if (!valid(data) || !total) return <Missing label={label} />;
  const active = hover ?? selected;
  const current = active == null ? undefined : data[active];
  const ratio = clamp(innerRadius, 0.9);
  const r = 24 * (1 + ratio);
  const select = (i: number) => {
    setSelected(selected === i ? undefined : i);
    onSelect?.(i);
  };
  let start = 0;
  return (
    <div className={classes('donut', className)} role="group" aria-label={label}>
      <div className="limi-ring">
        <svg viewBox="0 0 100 100" aria-hidden>
          {data.map((d, i) => {
            const frac = (d.value / total) * 100,
              from = start;
            start += frac;
            const gap = data.filter((s) => s.value > 0).length === 1 ? 0 : Math.min(0.7, frac * 0.22);
            return (
              frac > 0 && (
                <circle
                  key={i}
                  cx="50"
                  cy="50"
                  r={r}
                  pathLength="100"
                  stroke={ink(d, i)}
                  fill="none"
                  transform="rotate(-90 50 50)"
                  strokeWidth={48 * (1 - ratio)}
                  strokeDasharray={frac - gap + ' ' + (100 - frac + gap)}
                  strokeDashoffset={-from - gap / 2}
                  opacity={current && active !== i ? 0.38 : 1}
                  onPointerEnter={() => setHover(i)}
                  onPointerLeave={() => setHover(undefined)}
                  onClick={() => select(i)}
                />
              )
            );
          })}
        </svg>
        {ratio >= 0.56 && (
          <span aria-hidden>
            <b>{current ? percent(current.value / total) : formatValue(total)}</b>
            <small>{current?.label ?? centerLabel}</small>
          </span>
        )}
      </div>
      <div className="limi-ring-key">
        {data.map((d, i) => (
          <button
            type="button"
            key={i}
            className="squircle"
            aria-pressed={selected === i}
            aria-label={d.label + t('，') + formatValue(d.value) + t('，占比 ') + percent(d.value / total)}
            onPointerEnter={() => setHover(i)}
            onPointerLeave={() => setHover(undefined)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(undefined)}
            onClick={() => select(i)}
          >
            <i style={{ background: ink(d, i) }} />
            <span>{d.label}</span>
            <b>{formatValue(d.value)}</b>
            <small>{percent(d.value / total)}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

function Horizontal({
  label,
  data,
  formatValue = number,
  onSelect,
  className,
  funnel,
}: CategoryChartProps & { funnel?: boolean }) {
  if (!valid(data)) return <Missing label={label} />;
  const max = Math.max(0, ...data.map((d) => d.value));
  return (
    <div className={classes(funnel ? 'funnel' : 'rank', className)} role="group" aria-label={label}>
      {data.map((d, i) => {
        const width = max ? (d.value / max) * 100 : 0;
        const next = max ? ((data[i + 1]?.value ?? d.value) / max) * 100 : 0;
        const tag = funnel && data[0].value ? percent(d.value / data[0].value) : null;
        const content = (
          <>
            <span>{d.label}</span>
            <div aria-hidden>
              <i
                style={{
                  background: ink(d, i),
                  width: funnel ? '100%' : width + '%',
                  clipPath: funnel
                    ? 'polygon(' +
                      (50 - width / 2) +
                      '% 0,' +
                      (50 + width / 2) +
                      '% 0,' +
                      (50 + next / 2) +
                      '% 100%,' +
                      (50 - next / 2) +
                      '% 100%)'
                    : undefined,
                }}
              />
            </div>
            <b>{formatValue(d.value)}</b>
            {tag && <small>{tag}</small>}
          </>
        );
        return onSelect ? (
          <button type="button" key={i} className="squircle" onClick={() => onSelect(i)}>
            {content}
          </button>
        ) : (
          <div key={i}>{content}</div>
        );
      })}
    </div>
  );
}
export function RankChart(props: CategoryChartProps) {
  return <Horizontal {...props} />;
}
export function FunnelChart(props: CategoryChartProps) {
  return <Horizontal {...props} funnel />;
}

const activityModes = { day: '每天', week: '每周', cumulative: '累计总量' } as const;
export type ActivityMode = keyof typeof activityModes;
export type ActivityPeriod = { start: string; end: string; value: number };
export type ActivityCalendarProps = Pick<Base, 'label' | 'formatValue' | 'className'> & {
  title?: ReactNode;
  year: number;
  data: readonly { date: string; value: number }[];
  mode?: ActivityMode;
  defaultMode?: ActivityMode;
  onModeChange?: (mode: ActivityMode) => void;
  onSelect?: (period: ActivityPeriod) => void;
};

// 只用 UTC 日历生成键，跨时区和夏令时都不会将一天移入相邻列。
function activityYear(year: number, data: ActivityCalendarProps['data'], mode: ActivityMode) {
  if (!Number.isInteger(year) || year < 1000 || year > 9999) return;
  const totals = new Map<string, number>();
  for (const { date, value } of data) {
    if (Number.isFinite(value) && value >= 0) totals.set(date, (totals.get(date) ?? 0) + value);
  }
  const day = new Date(Date.UTC(year, 0, 1));
  const offset = (day.getUTCDay() + 6) % 7;
  const periods: ActivityPeriod[] = [];
  let sum = 0;
  while (day.getUTCFullYear() === year) {
    const date = day.toISOString().slice(0, 10);
    const value = totals.get(date) ?? 0;
    if (mode === 'week' && periods.length && day.getUTCDay() !== 1) {
      const week = periods[periods.length - 1];
      week.value += value;
      week.end = date;
    } else {
      if (mode === 'cumulative') sum += value;
      periods.push({
        start: mode === 'cumulative' ? year + '-01-01' : date,
        end: date,
        value: mode === 'cumulative' ? sum : value,
      });
    }
    day.setUTCDate(day.getUTCDate() + 1);
  }
  const peak = Math.max(...periods.map(p => p.value));
  if (!Number.isFinite(peak)) return;
  const weeks = mode === 'week' ? periods.length : Math.ceil((periods.length + offset) / 7);
  return { periods, offset, peak, weeks };
}

export function ActivityCalendar({
  label, title, year, data, mode: controlled, defaultMode = 'day',
  onModeChange, onSelect, formatValue = number, className,
}: ActivityCalendarProps) {
  const { locale, t } = useLimiLocale();
  const [localMode, setMode] = useState(defaultMode);
  const mode = controlled ?? localMode;
  const weekly = mode === 'week';
  const calendar = useMemo(() => activityYear(year, data, mode), [year, data, mode]);
  const { active, index, move, bind } = useCursor(
    label + t('，') + year + t(' 年，') + t(activityModes[mode]),
    calendar?.periods.length ?? 0,
    onSelect && calendar ? i => onSelect(calendar.periods[i]) : undefined,
    weekly ? { retain: true } : { across: 7, down: 1, retain: true },
  );
  if (!calendar) return <Missing label={label} />;
  const { periods, offset, peak, weeks } = calendar;
  const current = periods[index];
  const short = (date: string) => date.slice(5).replace('-', '/');
  const date = weekly ? short(current.start) + ' – ' + short(current.end)
    : (mode === 'cumulative' ? t('截至 ') : '') + short(current.end);
  const value = formatValue(current.value);

  function cell(week: number, row: number) {
    const id = weekly ? week : week * 7 + row - offset;
    const period = periods[id];
    if (!period) return <span key={row} />;
    const ratio = peak ? period.value / peak : 0;
    // 周视图在原位用七格柱高表示周总量，零值保持底色。
    const filled = !weekly || row >= 7 - Math.ceil(ratio * 7);
    const level = filled ? Math.ceil(ratio * 4) : 0;
    return (
      <span
        key={row}
        data-level={level}
        data-active={(!weekly && active === id) || undefined}
        onPointerEnter={() => move(id)}
        onPointerDown={() => move(id)}
        onClick={() => { move(id); onSelect?.(period); }}
      />
    );
  }

  return (
    <div className={classes('activity', className)}>
      <div className="limi-activity-header">
        <strong>{title ?? label}</strong>
        <span aria-hidden className="limi-activity-readout" data-visible={active != null}>
          {date} <b>{value}</b>
        </span>
        <div role="group" aria-label={t('统计方式')}>
          {(Object.keys(activityModes) as ActivityMode[]).map(key => (
            <button
              className="squircle"
              type="button"
              key={key}
              aria-pressed={mode === key}
              onClick={() => {
                if (mode === key) return;
                move(undefined);
                if (controlled === undefined) setMode(key);
                onModeChange?.(key);
              }}
            >
              {t(activityModes[key])}
            </button>
          ))}
        </div>
      </div>
      <div className="limi-activity-plot" {...bind(date + t('，') + value)}>
        {[26, weeks - 26].map((count, half) => (
          <div className="limi-activity-half" key={half} aria-hidden style={{ flexGrow: count }}>
            <div className="limi-activity-weeks">
              {Array.from({ length: count }, (_, w) => (
                <div key={w} data-active={(weekly && active === half * 26 + w) || undefined}>
                  {Array.from({ length: 7 }, (_, row) => cell(half * 26 + w, row))}
                </div>
              ))}
            </div>
            <div className="limi-activity-months">
              {Array.from({ length: 6 }, (_, m) => <span key={m}>{locale === 'en-US' ? ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][half * 6 + m] : (half * 6 + m + 1) + '月'}</span>)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Heatmap({
  label,
  columns,
  rows,
  color = hue(0),
  formatValue = number,
  onSelect,
  className,
}: HeatmapProps) {
  const n = columns.length;
  const values = rows.flatMap((r) => r.values);
  const { active, index, move, bind } = useCursor(label, values.length, onSelect, { down: n === 1 ? -1 : n });
  if (
    !n ||
    !rows.length ||
    rows.some((r) => r.values.length !== n) ||
    !values.every((v) => Number.isFinite(v) && v >= 0)
  )
    return <Missing label={label} />;
  const max = Math.max(...values);
  const title = rows[Math.floor(index / n)].label + ' · ' + columns[index % n];
  return (
    <div className={classes('heat', className)} style={{ '--limi-heat-color': color } as CSSProperties}>
      <div
        className="limi-heat-grid"
        {...bind(title + ' ' + formatValue(values[index]))}
        style={{ gridTemplateColumns: 'auto repeat(' + n + ', minmax(0,1fr))' }}
      >
        <span />
        {columns.map((col, i) => (
          <span key={i} aria-hidden>
            {col}
          </span>
        ))}
        {rows.map((row, j) => (
          <div key={j} className="limi-heat-row" aria-hidden>
            <span>{row.label}</span>
            {row.values.map((value, i) => {
              const id = j * n + i;
              return (
                <div
                  key={i}
                  data-active={id === active}
                  onPointerEnter={() => move(id)}
                  onPointerDown={() => move(id)}
                  onClick={() => {
                    move(id);
                    onSelect?.(id);
                  }}
                  style={{
                    backgroundColor:
                      'color-mix(in srgb, ' +
                      color +
                      ' ' +
                      (max ? 8 + (92 * value) / max : 8) +
                      '%, var(--limi-surface))',
                  }}
                >
                  {active === id && (
                    <Tooltip
                      x={50}
                      y={j >= rows.length / 2 ? 90 : 10}
                      align={i / (n - 1) < 0.34 ? 0 : i / (n - 1) > 0.66 ? 1 : 0.5}
                    >
                      <strong>{title}</strong>
                      {formatValue(value)}
                    </Tooltip>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="limi-heat-scale">
        0<i />
        {formatValue(max)}
      </div>
    </div>
  );
}

export function RadarChart({
  label,
  data,
  max = 100,
  color = hue(0),
  className,
  onSelect,
  formatValue = number,
}: RadarChartProps) {
  const { t } = useLimiLocale();
  const [active, setActive] = useState<number>();
  if (data.length < 3 || !valid(data) || !Number.isFinite(max) || max <= 0) return <Missing label={label} />;
  const pos = (i: number, ratio = 1) => {
    const a = (Math.PI * 2 * i) / data.length;
    return [150 + Math.sin(a) * 82 * ratio, 118 - Math.cos(a) * 82 * ratio];
  };
  const poly = (scale?: number) =>
    data.map((d, i) => pos(i, scale ?? clamp(d.value / max, 1)).join(',')).join(' ');
  return (
    <div className={classes('radar', className)} role="group" aria-label={label}>
      <svg
        viewBox="0 0 300 236"
        width="100%"
        height="236"
        role={onSelect ? 'group' : 'img'}
        aria-label={data.map((d) => d.label + ' ' + formatValue(d.value)).join(t('，'))}
      >
        {[0.25, 0.5, 0.75, 1].map((n) => (
          <polygon key={n} points={poly(n)} fill="none" stroke="var(--limi-border-control)" />
        ))}
        {data.map((_, i) => (
          <path key={i} d={'M150 118L' + pos(i).join(' ')} stroke="var(--limi-border-control)" />
        ))}
        <polygon
          points={poly()}
          strokeWidth="2"
          stroke={color}
          fill={color}
          fillOpacity=".14"
          strokeLinejoin="round"
        />
        {data.map((d, i) => {
          const [x, y] = pos(i, clamp(d.value / max, 1));
          const [tx, ty] = pos(i, 1.28);
          return (
            <g
              key={i}
              onPointerEnter={() => setActive(i)}
              onPointerLeave={() => setActive(undefined)}
              role={onSelect ? 'button' : undefined}
              tabIndex={onSelect ? 0 : undefined}
              onClick={() => onSelect?.(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(undefined)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect?.(i);
                }
              }}
            >
              <circle
                cx={x}
                cy={y}
                r={active === i ? 5 : 3.5}
                fill={color}
                stroke="var(--limi-surface)"
                strokeWidth="1.5"
              />
              <text x={tx} y={ty + 4} fill="currentColor" textAnchor="middle">
                {d.label} {formatValue(d.value)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
