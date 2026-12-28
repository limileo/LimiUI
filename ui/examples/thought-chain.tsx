import { useState } from 'react';
import { useLimiLocale, Button, ThoughtChain, Toolbar, type ThoughtChainItem } from '@/components/ui';

export default function ThoughtChainExample() {
  const { localize } = useLimiLocale();
  const [step, setStep] = useState(1);
  const [failed, setFailed] = useState(false);
  const items: ThoughtChainItem[] = [
    {
      id: 'find',
      title: localize("检索访谈记录", "Search interviews"),
      status: step === 0 ? 'running' : 'success',
      content: step === 0 ? localize("正在查找本月访谈。", "Looking up this month’s interviews.") : localize("找到 8 份记录，覆盖 3 个团队。", "Found 8 interviews across 3 teams."),
    },
    {
      id: 'group',
      title: localize("归纳共同诉求", "Group requests"),
      status: failed ? 'error' : step === 0 ? 'pending' : step === 1 ? 'running' : 'success',
      parallel:
        step > 0
          ? [
              { id: 'tags', title: localize("提取标签", "Extract tags"), status: 'success', duration: 0.6 },
              {
                id: 'match',
                title: localize("匹配相似问题", "Match issues"),
                status: failed ? 'error' : step === 1 ? 'running' : 'success',
                duration: step > 1 ? 1.2 : undefined,
              },
            ]
          : undefined,
      description: failed ? localize("读取超时，请重试。", "Read timed out. Try again.") : undefined,
      content: step < 2 ? localize("按使用场景整理相似的反馈。", "Grouping similar feedback by use case.") : localize("主要集中在检索、协作与导出。", "Search, collaboration and exports came up most."),
    },
    {
      id: 'report',
      title: localize("生成摘要", "Summarize"),
      status: step < 2 ? 'pending' : step === 2 ? 'running' : 'success',
      content: step < 3 ? localize("将附上原始记录的引用。", "The summary will include citations.") : localize("摘要已生成，附 8 条引用。", "Summary ready with 8 citations."),
    },
  ];
  return (
    <div style={{ display: 'grid', gap: 16, width: '100%' }}>
      <ThoughtChain items={items} defaultOpenIds={['group']} onRetry={() => setFailed(false)} />
      <Toolbar size="sm">
        <Button variant="soft" disabled={failed} onClick={() => setStep((step + 1) % 4)}>
          {step === 3 ? localize("重播", "Replay") : step === 2 ? localize("完成", "Done") : localize("下一步", "Next")}
        </Button>
        {step === 1 && !failed && (
          <Button variant="ghost" onClick={() => setFailed(true)}>
            {localize("模拟失败", "Simulate failure")}
          </Button>
        )}
      </Toolbar>
    </div>
  );
}
