import { useEffect, useState } from 'react';
import { useLimiLocale, Button, Toolbar, ToolCall, type AIStatus } from '@/components/ui';

export default function ToolCallExample() {
  const { localize } = useLimiLocale();
  const [status, setStatus] = useState<AIStatus>('success');
  useEffect(() => {
    if (status !== 'running') return;
    const timer = setTimeout(() => setStatus('success'), 1800);
    return () => clearTimeout(timer);
  }, [status]);
  return (
    <div style={{ display: 'grid', gap: 12, width: '100%', justifyItems: 'start' }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'start' }}>
        <ToolCall name="list_files" variant="chip" status="success" output={localize("8 个文件", "8 files")} duration={0.4} />
        <ToolCall
          variant="chip"
          duration={status === 'success' ? 1.8 : undefined}
          name="search_notes"
          status={status}
          input={localize("{ \"query\": \"本月访谈\" }", "{ \"query\": \"Interviews this month\" }")}
          output={status === 'error' ? localize("连接超时", "Connection timed out") : status === 'success' ? '{ "matches": 8 }' : undefined}
          onRetry={() => setStatus('running')}
        />
      </div>
      {status === 'success' && (
        <Toolbar size="sm">
          <Button variant="soft" onClick={() => setStatus('running')}>
            {localize("重新调用", "Run again")}
          </Button>
          <Button variant="ghost" onClick={() => setStatus('error')}>
            {localize("模拟失败", "Simulate failure")}
          </Button>
        </Toolbar>
      )}
    </div>
  );
}
