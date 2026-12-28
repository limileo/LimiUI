import { useState } from 'react';
import { useLimiLocale, Button, ToolApproval, type ToolApprovalProps } from '@/components/ui';

export default function ToolApprovalExample() {
  const { localize } = useLimiLocale();
  const [status, setStatus] = useState<ToolApprovalProps['status']>('pending');
  return (
    <div style={{ display: 'grid', gap: 12, width: '100%', justifyItems: 'start' }}>
      <ToolApproval title={localize("允许读取本月访谈记录？", "Read this month’s interviews?")} status={status}
        description={localize("仅读取「用户研究」中的 8 份文档，生成摘要后不再访问。", "Read 8 files in User research for this summary only.")}
        onApprove={() => setStatus('approved')} onReject={() => setStatus('rejected')} />
      {status !== 'pending' && (
        <Button size="sm" variant="soft" onClick={() => setStatus('pending')}>{localize("重新请求", "Ask again")}</Button>
      )}
    </div>
  );
}
