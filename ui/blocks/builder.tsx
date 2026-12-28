import { useLimiLocale } from '@/components/ui';
import { useState } from 'react';
import { AgentBuilder } from '@/components/ui/blocks';

export default function BuilderExample() {
  const { localize } = useLimiLocale();
  const [agent, set] = useState({ name: localize("周报助手", "Weekly report assistant"), model: 'light', instructions: localize("根据本周完成的工作写一份简洁的周报。", "Summarize this week’s work in a short report.") });
  const [saved, show] = useState('');
  return <div className="limi-block">
    <AgentBuilder value={agent} onChange={value => { set(value); show(''); }}
      models={[{ id: 'light', name: localize("快速", "Fast") }, { id: 'pro', name: localize("专业", "Pro") }]}
      onSave={config => show(JSON.stringify(config, null, 2))} />
    {saved && <pre style={{ whiteSpace: 'pre-wrap' }}>{saved}</pre>}
  </div>;
}
