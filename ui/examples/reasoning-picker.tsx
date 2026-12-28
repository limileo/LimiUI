import { useState } from 'react';
import { useLimiLocale, ReasoningPicker, type ReasoningEffort } from '@/components/ui';

export default function ReasoningExample() {
  const english = useLimiLocale().locale === 'en-US';
  const models = [
    { id: 'pro', name: 'Limi Pro', description: (english ? "Low through extra high" : "支持低、中、高、极高四档") },
    { id: 'flash', name: 'Limi Flash', description: (english ? "Low and medium" : "支持低、中两档") },
  ];
  const [effort, set] = useState<ReasoningEffort>('high');
  const [model, choose] = useState('pro');
  return <ReasoningPicker variant="inline" value={effort} onChange={set} defaultEffort="medium"
    efforts={model === 'flash' ? ['low', 'medium'] : undefined}
    modelPicker={{ items: models, value: model, onChange: next => {
      choose(next);
      if (next === 'flash' && (effort === 'high' || effort === 'xhigh')) set('medium');
    }}}/>;
}
