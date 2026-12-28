import { useState } from 'react';
import { useLimiLocale, Sender, Suggestion } from '@/components/ui';

export default function SuggestionExample() {
  const { localize } = useLimiLocale();
  const [draft, setDraft] = useState('');
  const [sent, setSent] = useState('');
  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'grid', gap: 'var(--limi-space-3)' }}>
        <Suggestion items={[localize("有哪些风险？", "What are the risks?"), localize("按优先级列出待办事项", "List tasks by priority")]} onSelect={setDraft} />
        <Sender value={draft} onChange={setDraft} placeholder={localize("选择一条追问…", "Pick a follow-up…")}
          onSubmit={text => { setSent(text); setDraft(''); }} />
      </div>
      <span role="status" className="limi-control-note">{sent && localize(`已发送「${sent}」`, `Sent “${sent}”`)}</span>
    </div>
  );
}
