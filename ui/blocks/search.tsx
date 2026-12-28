import { useState } from 'react';
import { useLimiLocale, Button } from '@/components/ui';
import { WebSearch } from '@/components/ui/blocks';

export default function SearchExample() {
  const { localize } = useLimiLocale();
  const [done, finish] = useState(false);
  return (
    <div className="limi-block">
      <WebSearch
        query={localize("查找 React 组件文档", "Find React documentation")}
        status={done ? 'success' : 'error'}
        onRetry={() => finish(true)}
        visibleCount={2}
        results={[
          {
            id: 'hooks',
            title: 'React · Hooks',
            status: done ? 'cited' : 'read',
            href: 'https://react.dev/reference/react/hooks',
          },
          {
            id: 'state',
            title: localize("React · 管理状态", "React · Managing state"),
            status: done ? 'read' : 'error',
            href: 'https://react.dev/learn/managing-state',
          },
          {
            status: done ? 'read' : 'pending',
            id: 'react',
            title: localize("React · 描述 UI", "React · Describing the UI"),
            href: 'https://react.dev/learn/describing-the-ui',
          },
        ]}
      />
      {done && (
        <Button variant="soft" onClick={() => finish(false)}>
          {localize("模拟断网", "Go offline")}
        </Button>
      )}
    </div>
  );
}
