import { useState } from 'react';
import { useLimiLocale, Button } from '@/components/ui';
import { AgentProgress } from '@/components/ui/blocks';

export default function ProgressExample() {
  const { localize } = useLimiLocale();
  const [ok, setOk] = useState(false);
  return (
    <div className="limi-block">
      <AgentProgress
        compact
        note={localize("访谈分析", "Interview analysis")}
        onRetry={(id) => setOk(id === 'outline')}
        items={[
          { id: 'read', title: localize("读取访谈", "Read interviews"), status: 'success', content: localize("已读取 8 份资料。", "Read all 8 interviews.") },
          {
            id: 'outline',
            title: localize("提取要点", "Extract insights"),
            status: ok ? 'success' : 'error',
            content: ok ? localize("已整理 2 条建议。", "Found 2 suggestions.") : localize("连接中断，已保留上一步结果。", "Connection lost. Your last result was saved."),
          },
          { id: 'write', title: localize("撰写报告", "Write report"), status: ok ? 'success' : 'pending' },
        ]}
      />
      {ok && (
        <Button variant="soft" onClick={() => setOk(false)}>
          {localize("模拟失败", "Simulate failure")}
        </Button>
      )}
    </div>
  );
}
