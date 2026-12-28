import { useState } from 'react';
import { useLimiLocale, AreaChart, Badge, Button, Card, RankChart, SegmentedControl } from '@/components/ui';
import { Icon } from '@/components/ui/icons';

const hiddenParts: string[] = [];

const visits = [
  1280, 1570, 1340, 1620, 1430, 1720, 1750, 1540, 1830, 1750, 1620, 1710, 1630, 1980,
  1520, 1730, 1520, 2010, 1860, 1830, 2250, 2040, 1870, 2320, 2160, 2440, 2190, 2670,
];
const total = (values: number[]) => values.reduce((sum, n) => sum + n, 0);

export default function Traffic({ hidden = hiddenParts }: { hidden?: string[] }) {
  const { localize } = useLimiLocale();
  const [range, setRange] = useState('14');
  const days = hidden.includes('SegmentedControl') ? 14 : Number(range);
  const labels = visits.slice(-days).map((_, i) => '6/' + (29 - days + i));
  const current = visits.slice(-days);
  const previous = visits.slice(-2 * days, -days);
  const growth = (total(current) / total(previous) - 1) * 100;
  const direct = Math.round(total(current) * .32);
  const search = Math.round(total(current) * (days === 7 ? .56 : .48));
  const channels = [
    { label: localize("自然搜索", "Organic search"), value: search }, { label: localize("直接访问", "Direct"), value: direct },
    { label: localize("社区分享", "Community"), value: total(current) - search - direct },
  ];

  function exportCSV() {
    const rows = labels.map((day, i) => [day, current[i], previous[i]].join(','));
    const file = new Blob([localize("﻿日期,本期访问量,上期同期访问量\n", "﻿Date,Visits,Previous visits\n") + rows.join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = localize("访问量-", "visits-") + days + localize("天.csv", "-days.csv");
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  return <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 14 }}>
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
      <strong style={{ marginRight: 'auto', fontSize: 16 }}>{localize("访问概览", "Traffic overview")}</strong>
      {!hidden.includes('SegmentedControl') && <div data-piece="SegmentedControl">
        <SegmentedControl label={localize("统计周期", "Period")} value={range} onChange={setRange}
          options={[{ value: '7', label: localize("7 天", "7 days") }, { value: '14', label: localize("14 天", "14 days") }]} />
      </div>}
      {!hidden.includes('Button') && <div data-piece="Button">
        <Button variant="secondary" aria-label={localize("导出访问量 CSV", "Export visits as CSV")} onClick={exportCSV}>
          <Icon name="download" size={16} animated />CSV
        </Button>
      </div>}
    </div>
    <div aria-live="polite" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <strong style={{ fontSize: 32, fontWeight: 600, letterSpacing: '-.04em' }}>
        {total(current).toLocaleString('zh-CN')}
      </strong>
      {!hidden.includes('Badge') && <span data-piece="Badge">
        <Badge tone={growth >= 0 ? 'success' : 'danger'}>{localize("环比", "vs. prior period")} {growth >= 0 ? '+' : ''}{growth.toFixed(1)}%</Badge>
      </span>}
    </div>
    {!hidden.includes('AreaChart') && <div data-piece="AreaChart">
      <AreaChart label={localize("访问趋势", "Traffic trends")} labels={labels} height={124} series={[
        { name: localize("本期", "Current"), values: current },
        { name: localize("上期", "Previous"), values: previous, dashed: true, color: 'var(--limi-fg-muted)' },
      ]} />
    </div>}
    {!hidden.includes('RankChart') && <div data-piece="RankChart" style={{ display: 'grid', gap: 8 }}>
      <strong>{localize("流量来源", "Traffic sources")}</strong>
      <RankChart label={localize("各渠道访问量", "Visits by channel")} data={channels} />
    </div>}
  </Card>;
}
