import { useState } from 'react';
import { useLimiLocale, Button, BeamFlow, SegmentedControl } from '@/components/ui';
import { Icon } from '@/components/ui/icons';

export default function Example() {
  const { localize } = useLimiLocale();
  const [paused, setPaused] = useState(false);
  const [mode, setMode] = useState('7');
  return (
    <div style={{ width: '100%' }}>
      <BeamFlow label={localize("数据汇流", "Data streams")} lanes={Number(mode)} interactive paused={paused} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, flexWrap: 'wrap', padding: 12 }}>
        <SegmentedControl label={localize("通道数", "Channels")} value={mode} onChange={setMode}
          options={[{ value: '3', label: localize("3 路", "3") }, { value: '7', label: localize("7 路", "7") }, { value: '11', label: localize("11 路", "11") }]} />
        <Button variant="ghost" aria-label={paused ? localize("继续数据汇流", "Resume streams") : localize("暂停数据汇流", "Pause streams")}
          onClick={() => setPaused(value => !value)} style={{ width: 36, padding: 0 }}>
          <Icon name={paused ? 'play' : 'pause'} size={16} animated />
        </Button>
      </div>
    </div>
  );
}
