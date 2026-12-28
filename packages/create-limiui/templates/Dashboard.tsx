'use client';

import { useState } from 'react';
import { Card, LineChart, Metric, SegmentedControl, useLimiLocale } from 'limiui';

type Day = { date: string; requests: number };

const sample: Day[] = [
  820, 940, 760, 1090, 1180, 970, 1220,
  1150, 1340, 1280, 1580, 1370, 1490, 1720,
].map((requests, i) => ({ date: '2026-06-' + String(i + 1).padStart(2, '0'), requests }));

// Daily totals, oldest first. Dates are calendar dates in YYYY-MM-DD format.
export default function Dashboard({ days = sample }: { days?: readonly Day[] }) {
  const { locale, localize } = useLimiLocale();
  const [period, setPeriod] = useState('7');
  const visible = days.slice(-Number(period));
  const values = visible.map(day => day.requests);
  const total = values.reduce((sum, value) => sum + value, 0);
  const date = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const label = localize('请求次数', 'Requests');

  return (
    <Card as="section" aria-label={localize('请求概览', 'Request overview')}
      style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--limi-space-5)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <Metric aria-live="polite" label={label} value={visible.length ? total.toLocaleString(locale) : '—'} />
        <SegmentedControl label={localize('统计周期', 'Period')} value={period} onChange={setPeriod}
          options={[
            { value: '7', label: localize('7 天', '7 days') },
            { value: '14', label: localize('14 天', '14 days') },
          ]} />
      </div>
      {visible.length ? (
        <LineChart label={localize('每日请求趋势', 'Daily requests')}
          labels={visible.map(day => date.format(new Date(day.date)))}
          series={[{ name: label, values }]} />
      ) : (
        <div role="status">{localize('暂无请求数据', 'No request data')}</div>
      )}
    </Card>
  );
}
