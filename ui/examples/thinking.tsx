import { useState } from 'react';
import { useLimiLocale, Button, Thinking, Toolbar, type AIStatus } from '@/components/ui';

export default function ThinkingExample() {
  const english = useLimiLocale().locale === 'en-US';
  const [status, setStatus] = useState<AIStatus>('running');
  const running = status === 'running';
  return (
    <div style={{ display: 'grid', gap: 16, width: '100%' }}>
      <Thinking status={status} defaultOpen>
        {running
          ? (english ? "Found 8 interviews. Grouping requests." : "已找到 8 份访谈，正在归纳诉求。")
          : status === 'success'
            ? (english ? "Found 3 frequent requests." : "已整理出 3 项高频诉求。")
            : (english ? "Stopped. Kept 8 records." : "已停止整理，保留找到的 8 份记录。")}
      </Thinking>
      {running && (
        <div style={{ display: 'flex', gap: 18 }}>
          <Thinking variant="dots" />
          <Thinking variant="bar" />
        </div>
      )}
      <Toolbar size="sm">
        <Button variant="soft" onClick={() => setStatus(running ? 'success' : 'running')}>
          {running ? (english ? "Finish" : "完成") : (english ? "Replay" : "重播")}
        </Button>
        {running && (
          <Button variant="ghost" onClick={() => setStatus('stopped')}>
            {english ? "Stop" : "停止"}
          </Button>
        )}
      </Toolbar>
    </div>
  );
}
