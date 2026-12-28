import { useState } from 'react';
import { useLimiLocale, QuotaBanner, Button, Input } from '@/components/ui';

export default function QuotaBannerExample() {
  const { localize } = useLimiLocale();
  const [used, set] = useState(4);
  const [resetAt, reset] = useState<number>();
  return (
    <div style={{ display: 'grid', gap: 12, width: '100%' }}>
      <QuotaBanner
        used={used}
        limit={5}
        resetAt={resetAt}
        onRefresh={() => {
          set(0);
          reset(undefined);
        }}
        action={
          <Button
            size="sm"
            disabled={used >= 5}
            onClick={() => {
              set(used + 1);
              if (used === 4) reset(Date.now() + 10000);
            }}
          >
            {localize("模拟消耗", "Use credits")}
          </Button>
        }
      />
      <Input aria-label={localize("草稿", "Draft")} placeholder={localize("额度用完，草稿仍可编辑", "No credits left. You can still edit.")} />
    </div>
  );
}
