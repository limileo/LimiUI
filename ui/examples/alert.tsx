import { useState } from 'react';
import { useLimiLocale, Alert, Button } from '@/components/ui';

export default function AlertDemo() {
  const { localize } = useLimiLocale();
  const [done, finish] = useState(false);
  const [visible, setVisible] = useState(true);
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div>{localize("上周的高频反馈有哪些？", "What were the top issues last week?")}</div>
      <div>{localize("检索速度", "Search speed")}{done ? localize("、文件导出和协作权限。", ", file exports and sharing permissions.") : '…'}</div>
      {!done && (
        <Alert tone="danger" variant="inline" onRetry={() => finish(true)}>
          {localize("连接中断，已保留片段。", "Offline. Draft saved.")}
        </Alert>
      )}
      {visible ? (
        <Alert
          title={localize("即将达到用量上限", "Near usage limit")}
          tone="warning"
          onClose={() => setVisible(false)}
          style={{ maxWidth: 320 }}
        >
          {localize("本月剩余 120 次调用。", "120 requests left this month.")}
        </Alert>
      ) : (
        <Button variant="secondary" onClick={() => setVisible(true)}>
          {localize("重新显示", "Show again")}
        </Button>
      )}
    </div>
  );
}
