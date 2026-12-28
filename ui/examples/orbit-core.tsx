import { useState } from 'react';
import { useLimiLocale, Button, OrbitCore, SegmentedControl } from '@/components/ui';
import { Icon } from '@/components/ui/icons';

export default function Example() {
  const { localize } = useLimiLocale();
  const [paused, setPaused] = useState(false);
  const [mode, setMode] = useState('4');
  return (
    <div style={{ width: '100%' }}>
      <OrbitCore label={localize("轨道核心", "Orbit core")} rings={Number(mode)} interactive paused={paused} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, flexWrap: 'wrap', padding: 12 }}>
        <SegmentedControl label={localize("轨道数", "Orbits")} value={mode} onChange={setMode}
          options={[{ value: '2', label: localize("双轨", "Two") }, { value: '4', label: localize("四轨", "Four") }, { value: '6', label: localize("六轨", "Six") }]} />
        <Button variant="ghost" aria-label={paused ? localize("继续轨道核心", "Resume orbit") : localize("暂停轨道核心", "Pause orbit")}
          onClick={() => setPaused(value => !value)} style={{ width: 36, padding: 0 }}>
          <Icon name={paused ? 'play' : 'pause'} size={16} animated />
        </Button>
      </div>
    </div>
  );
}
