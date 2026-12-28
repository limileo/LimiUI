import { useState } from 'react';
import { useLimiLocale, AgentPlan, type PlanStep } from '@/components/ui';

export default function AgentPlanExample() {
  const { localize } = useLimiLocale();
  const [items, set] = useState<PlanStep[]>([
    { id: 'read', title: localize("读取已选访谈", "Read selected interviews"), required: true, selected: true },
    { id: 'tags', title: localize("标注用户原话", "Highlight quotes"), dependsOn: ['read'], selected: true },
    { id: 'summary', title: localize("汇总问题", "Summarize issues"), dependsOn: ['read'], selected: true },
  ]);
  const [run, show] = useState('');
  return (
    <div style={{ width: '100%' }}>
      <AgentPlan
        items={items}
        onChange={(next) => {
          set(next);
          show('');
        }}
        onRun={(steps) => show(steps.map((s) => s.title).join(' → '))}
      />
      <small role="status" className="limi-control-note">{run && localize("本地执行顺序 · ", "Local steps · ") + run}</small>
    </div>
  );
}
