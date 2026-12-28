import { useState } from 'react';
import { useLimiLocale, Button, DotGlobe, SegmentedControl } from '@/components/ui';
import { Icon } from '@/components/ui/icons';

export default function Example() {
  const { localize } = useLimiLocale();
  const [paused, setPaused] = useState(false);
  const [mode, setMode] = useState('horizon');
  return (
    <div style={{ width: '100%' }}>
      <DotGlobe label={localize("点阵地球", "Dot globe")} variant={mode === 'sphere' ? 'sphere' : 'horizon'} interactive paused={paused} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, flexWrap: 'wrap', padding: 12 }}>
        <SegmentedControl label={localize("视角", "View")} value={mode} onChange={setMode}
          options={[{ value: 'horizon', label: localize("地平线", "Horizon") }, { value: 'sphere', label: localize("完整球体", "Globe") }]} />
        <Button variant="ghost" aria-label={paused ? localize("继续点阵地球", "Resume globe") : localize("暂停点阵地球", "Pause globe")}
          onClick={() => setPaused(value => !value)} style={{ width: 36, padding: 0 }}>
          <Icon name={paused ? 'play' : 'pause'} size={16} animated />
        </Button>
      </div>
    </div>
  );
}
