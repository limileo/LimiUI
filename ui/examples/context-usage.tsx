import { useState } from 'react';
import { useLimiLocale, ContextUsage, Slider } from '@/components/ui';

export default function Example() {
  const english = useLimiLocale().locale === 'en-US';
  const [used, setUsed] = useState(24576);
  return (
    <div style={{ display: 'grid', gap: 12, width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', rowGap: 8, flexWrap: 'wrap' }}>
        <ContextUsage
          inputTokens={used * 0.75}
          outputTokens={used * 0.25}
          estimatedCost={used ? (english ? "About ¥" : "约 ¥") + (used / 100000).toFixed(2) : undefined}
          used={used}
          limit={65536}
        />
        <ContextUsage compact used={used} limit={65536} />
      </div>
      <Slider aria-label={english ? "Sample context usage" : "模拟上下文用量"} max={65536} step={1024} value={used} onValueChange={setUsed} />
    </div>
  );
}
