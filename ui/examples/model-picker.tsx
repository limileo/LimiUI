import { useState } from 'react';
import { useLimiLocale, ModelPicker } from '@/components/ui';

export default function Example() {
  const english = useLimiLocale().locale === 'en-US';
  const models = [
    { id: 'auto', badgeTone: 'recommended' as const, name: (english ? "Auto" : "自动选择"), badge: (english ? "Top pick" : "推荐"), description: (english ? "Match the task to a model" : "根据问题匹配模型") },
    { id: 'flash', name: 'Flash', description: (english ? "Everyday questions and rewrites" : "适合日常问答和改写") },
    { id: 'pro', name: 'Pro', description: (english ? "Analysis and multi-step tasks" : "适合分析与多步骤任务") },
    { id: 'vision', name: 'Vision', description: (english ? "Currently unavailable" : "暂不可用"), disabled: true },
  ];
  const [model, setModel] = useState('auto');
  return (
    <div style={{ display: 'grid', gap: 16, justifyItems: 'start' }}>
      <ModelPicker items={models} value={model} onChange={setModel} />
      <ModelPicker variant="segmented" items={models.slice(0, 3)} value={model} onChange={setModel} />
    </div>
  );
}
