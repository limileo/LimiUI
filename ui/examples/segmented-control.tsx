import { useState } from 'react';
import { useLimiLocale, SegmentedControl } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  const [view, setView] = useState('week');
  return (
    <SegmentedControl label={localize("时间范围", "Date range")} value={view} onChange={setView}
      options={[{ value: 'day', label: localize("日", "Day") }, { value: 'week', label: localize("周", "Week") }, { value: 'month', label: localize("月", "Month") }]} />
  );
}
