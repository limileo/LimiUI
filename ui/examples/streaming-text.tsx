import { useEffect, useState } from 'react';
import { useLimiLocale, Button, StreamingText } from '@/components/ui';

export default function StreamingExample() {
  const { localize } = useLimiLocale();
  const answer = localize("已整理好会议纪要。\n本周先完成交互原型，周五一起复核。", "Meeting notes are ready.\nFinish the prototype this week and review it on Friday.");
  const [length, setLength] = useState(answer.length);
  const [paused, setPaused] = useState(false);
  const finished = length >= answer.length;
  const streaming = !paused && !finished;
  useEffect(() => {
    if (!streaming) return;
    const timer = setInterval(() => setLength(n => n + 1), 110);
    return () => clearInterval(timer);
  }, [streaming]);

  return (
    <div style={{ width: '100%', display: 'grid', gap: 12, justifyItems: 'start' }}>
      <StreamingText text={answer.slice(0, length)} streaming={streaming} />
      <Button variant="secondary" onClick={() => {
        if (finished) setLength(0);
        else setPaused(!paused);
      }}>{finished ? localize("重播回答", "Replay") : paused ? localize("继续", "Resume") : localize("暂停", "Pause")}</Button>
    </div>
  );
}
