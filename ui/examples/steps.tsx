import { useState } from 'react';
import { useLimiLocale, Steps, Button } from '@/components/ui';

export default function StepsDemo() {
  const { localize } = useLimiLocale();
  const [current, setCurrent] = useState(1);
  return (
    <div style={{ display: 'grid', width: '100%', gap: 16 }}>
      <Steps
        aria-label={localize("文档入库", "Add documents")}
        items={[localize("排队", "Queue"), localize("向量化", "Embed"), localize("索引", "Index"), localize("可检索", "Ready")]}
        details={[
          localize("8 份", "8 docs"),
          current > 1 ? '8 / 8' : current ? '3 / 8' : localize("等待", "Pending"),
          current > 2 ? '8 / 8' : current === 2 ? '2 / 8' : localize("等待", "Pending"),
          current === 4 ? localize("已就绪", "Ready") : localize("等待", "Pending"),
        ]}
        current={current}
      />
      <Button variant="soft" onClick={() => setCurrent((current + 1) % 5)}>
        {current === 4 ? localize("重新排队", "Requeue") : localize("模拟下一阶段", "Next stage")}
      </Button>
    </div>
  );
}
