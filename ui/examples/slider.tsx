import { useState } from 'react';
import { useLimiLocale, Slider } from '@/components/ui';

const percent = (value: number) => value + '%';

export default function Example() {
  const { localize } = useLimiLocale();
  const [quality, setQuality] = useState(65);
  const [position, setPosition] = useState(42);
  const label = { display: 'flex', justifyContent: 'space-between', fontVariantNumeric: 'tabular-nums', marginBottom: 'var(--limi-space-1)' };
  const readout = { color: 'var(--limi-highlight)', fontWeight: 600 };

  return (
    <div style={{ display: 'grid', width: '100%', gap: 16 }}>
      <div>
        <div style={label}>{localize("输出质量", "Quality")} <span style={readout}>{percent(quality)}</span></div>
        <Slider aria-label={localize("输出质量", "Quality")} value={quality} onValueChange={setQuality}
          formatValue={percent} showTooltip={false} />
      </div>
      <div>
        <div style={label}>{localize("预览进度", "Preview progress")} <span style={readout}>{percent(position)}</span></div>
        <Slider variant="timeline" aria-label={localize("预览进度", "Preview progress")} value={position}
          onValueChange={setPosition} formatValue={percent} showTooltip={false} />
      </div>
    </div>
  );
}
