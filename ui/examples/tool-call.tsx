import { useEffect, useState } from 'react';
import { useLimiLocale, Button, MessageList, StreamingText, Toolbar, ToolCall, type AIStatus } from '@/components/ui';

// 仅模拟本地回执。每次调用独立返回，手动结束、停止或重试后丢弃旧回执。
function useDemoStatus(status: AIStatus, delay?: number) {
  const [call, setCall] = useState({ status, delay });
  useEffect(() => {
    if (call.delay == null) return;
    const timer = setTimeout(() => {
      setCall(current => current === call ? { status: 'success', delay: undefined } : current);
    }, call.delay);
    return () => clearTimeout(timer);
  }, [call]);
  return {
    status: call.status,
    update: (status: AIStatus, delay?: number) => setCall({ status, delay }),
  };
}

function ParallelReply({ replay, onReplay }: { replay: boolean; onReplay: () => void }) {
  const { localize } = useLimiLocale();
  // 首屏留在 A 已返回、B 仍运行的时刻。重播时两项同时启动。
  const files = useDemoStatus(replay ? 'running' : 'success', replay ? 1600 : undefined);
  const notes = useDemoStatus('running', replay ? 5800 : undefined);
  const text = useDemoStatus(replay ? 'running' : 'success', replay ? 800 : undefined);
  const streaming = text.status === 'running';

  const calls = [files, notes];
  const done = calls.filter(c => c.status === 'success').length;
  const busy = streaming || calls.some(c => c.status === 'running' || c.status === 'pending');
  const stopped = calls.some(c => c.status === 'stopped') || text.status === 'stopped';
  const state = stopped ? localize('已停止', 'Stopped') : busy ? localize('执行中', 'Running')
    : notes.status === 'error' ? localize('B 检索失败', 'B failed') : '';
  const progress = localize(`已完成 ${done}/${calls.length}`, `${done}/${calls.length} complete`);

  function stop() {
    for (const call of [text, ...calls]) {
      if (call.status === 'running' || call.status === 'pending') call.update('stopped');
    }
  }

  return (
    <div style={{ display: 'grid', gap: 12, width: '100%', maxWidth: 480, gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
        paddingInline: 'var(--limi-message-inset)', minHeight: 'var(--limi-height-sm)' }}>
        <strong role="status" aria-atomic="true">{state && state + ' · '}{progress}</strong>
        {busy && <Button size="sm" variant="ghost" onClick={stop}>{localize('停止', 'Stop')}</Button>}
      </div>
      <MessageList busy={busy} maxHeight="none">
        <StreamingText streaming={streaming} text={text.status !== 'success'
          ? localize('我来核对', 'I’ll check')
          : localize('我来核对本周的录音和访谈笔记。', 'I’ll check this week’s recordings and interview notes.')} />
        <ToolCall name={localize('A · 录音文件', 'A · Recordings')} status={files.status} defaultOpen
          output={files.status === 'success' ? localize('找到 8 份录音，共 126 分钟。', '8 recordings, 126 minutes in total.') : undefined} />
        <ToolCall name={localize('B · 访谈笔记', 'B · Interview notes')} status={notes.status} defaultOpen
          output={notes.status === 'error' ? localize('检索超时。', 'Search timed out.')
            : notes.status === 'success' ? localize('找到 7 份笔记，周五的访谈缺少记录。', '7 notes found. Friday’s interview is missing.') : undefined}
          onRetry={stopped ? undefined : () => notes.update('running', 1800)} />
      </MessageList>
      <Toolbar size="sm" role="group" aria-label={localize('模拟工具回执', 'Simulate tool results')}
        style={{ justifyContent: 'center' }}>
        {notes.status === 'running' && <>
          <Button variant="soft" onClick={() => notes.update('success')}>{localize('让 B 返回', 'Finish B')}</Button>
          <Button variant="ghost" onClick={() => notes.update('error')}>{localize('B 超时', 'Fail B')}</Button>
        </>}
        <Button variant="ghost" onClick={onReplay}>{localize('重播', 'Replay')}</Button>
      </Toolbar>
    </div>
  );
}

export default function ToolCallExample() {
  const [version, setVersion] = useState(0);
  return <ParallelReply key={version} replay={version > 0} onReplay={() => setVersion(v => v + 1)} />;
}
