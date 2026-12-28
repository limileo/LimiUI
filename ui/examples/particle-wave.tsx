import { useState } from 'react';
import { useLimiLocale, Button, ParticleWave, SegmentedControl } from '@/components/ui';
import { Icon } from '@/components/ui/icons';

export default function Example() {
  const { localize } = useLimiLocale();
  const [paused, setPaused] = useState(false);
  const [mode, setMode] = useState('1');
  return (
    <div style={{ width: '100%' }}>
      <ParticleWave label={localize("粒子波浪", "Particle wave")} amplitude={Number(mode)} interactive paused={paused} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, flexWrap: 'wrap', padding: 12 }}>
        <SegmentedControl label={localize("波幅", "Amplitude")} value={mode} onChange={setMode}
          options={[{ value: '0.5', label: localize("轻柔", "Gentle") }, { value: '1', label: localize("起伏", "Rolling") }, { value: '1.4', label: localize("涌动", "Surge") }]} />
        <Button variant="ghost" aria-label={paused ? localize("继续粒子波浪", "Resume wave") : localize("暂停粒子波浪", "Pause wave")}
          onClick={() => setPaused(value => !value)} style={{ width: 36, padding: 0 }}>
          <Icon name={paused ? 'play' : 'pause'} size={16} animated />
        </Button>
      </div>
    </div>
  );
}
