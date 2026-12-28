import { useLimiLocale } from '@/components/ui';
import { useState } from 'react';
import { ModelCompare } from '@/components/ui/blocks';

export default function CompareExample() {
  const english = useLimiLocale().locale === 'en-US';
  const [selected, choose] = useState('');
  return <ModelCompare selected={selected} onPick={choose} answers={[
    { id: 'a', label: (english ? "Concise" : "简洁版"), text: (english ? "All tasks for today are done." : "今天的待办已全部完成。"), duration: 461, tokens: 12 },
    { id: 'b', label: (english ? "Playful" : "幽默版"), text: (english ? "Your list is empty. Don’t tell the boss yet." : "待办清空了，先别告诉老板。"), duration: 628, tokens: 16 },
  ]} />;
}
