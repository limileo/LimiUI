import { useState } from 'react';
import { useLimiLocale, Bubble, Prompts } from '@/components/ui';

export default function PromptsExample() {
  const { localize } = useLimiLocale();
  const items = [
    { label: localize("写作", "Write"), value: localize("帮我写一封邀请函", "Write an invitation") },
    { label: localize("翻译", "Translate"), value: localize("把这段话翻译成英文", "Translate this into French") },
    { label: localize("总结", "Summarize"), value: localize("提炼三条核心观点", "List three key points") },
  ];
  const [question, setQuestion] = useState('');
  return (
    <div style={{ display: 'grid', gap: 12, width: '100%' }}>
      <div aria-live="polite">
        {question ? <Bubble speaker="user">{question}</Bubble> : <Bubble>{localize("想从哪里开始？", "Where should we start?")}</Bubble>}
      </div>
      <Prompts items={items} onSelect={setQuestion} />
    </div>
  );
}
