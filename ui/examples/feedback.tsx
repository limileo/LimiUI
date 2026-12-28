import { useState } from 'react';
import { useLimiLocale, Feedback } from '@/components/ui';

export default function FeedbackExample() {
  const { localize } = useLimiLocale();
  const [vote, setVote] = useState<'up' | 'down' | null>(null);
  return (
    <div style={{ display: 'grid', gap: 8, justifyItems: 'center' }}>
      <span role="status">{vote === 'up' ? localize("谢谢你的肯定", "Thanks for the thumbs up") : vote === 'down' ? localize("已记录你的反馈", "Feedback saved") : localize("这条回答有帮助吗？", "Was this helpful?")}</span>
      <Feedback value={vote} onChange={setVote} />
    </div>
  );
}
