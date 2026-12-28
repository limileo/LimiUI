import { useId, useState } from 'react';
import { useLimiLocale, Metric, SegmentedControl } from '@/components/ui';

export default function Metrics() {
  const { localize } = useLimiLocale();
  const id = useId();
  const [period, setPeriod] = useState('week');
  const week = period === 'week';
  const transition = 'd var(--limi-time-move) var(--limi-ease-standard)';
  const points = week
    ? '0,44 18,37 36,41 54,25 72,30 90,18 108,27 126,24 144,31 162,14 180,18 198,10 216,22 234,17 252,20 270,8 288,12 306,3'
    : '0,47 18,48 36,35 54,40 72,36 90,39 108,29 126,34 144,20 162,23 180,25 198,14 216,10 234,17 252,11 270,16 288,6 306,9';

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 }}>
        <Metric label={localize("请求次数", "Requests")} value={week ? '24,816' : '98,642'} />
        <SegmentedControl
          label={localize("统计周期", "Period")} value={period} onChange={setPeriod}
          options={[{ value: 'week', label: localize("7 天", "7 days") }, { value: 'month', label: localize("30 天", "30 days") }]}
        />
      </div>
      <svg width="100%" height="56" viewBox="0 0 306 56" preserveAspectRatio="none"
        style={{ display: 'block', marginTop: 12 }} aria-hidden>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="var(--limi-brand-500)" stopOpacity=".18" />
            <stop offset="1" stopColor="var(--limi-brand-500)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`M0,56 L${points} 306,56 Z`} style={{ transition }} fill={`url(#${id})`} />
        <path d={`M${points}`} style={{ transition }} stroke="var(--limi-brand-500)" strokeWidth="2"
          strokeLinejoin="round" fill="none" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}
