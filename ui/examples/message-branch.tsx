import { useState } from 'react';
import { useLimiLocale, MessageBranch } from '@/components/ui';

export default function MessageBranchExample() {
  const { localize } = useLimiLocale();
  const answers = [localize("设计周报", "Design digest"), localize("本周设计进展与回顾", "This week in design"), localize("从草图到上线的这一周", "From sketch to launch")];
  const [current, setCurrent] = useState(2);
  return (
    <div style={{ display: 'grid', gap: 8, justifyItems: 'center' }}>
      <span aria-live="polite">{answers[current - 1]}</span>
      <MessageBranch current={current} total={answers.length} onChange={setCurrent} />
    </div>
  );
}
