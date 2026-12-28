import { useState } from 'react';
import { useLimiLocale, Button, Progress, Toolbar } from '@/components/ui';

export default function ProgressDemo() {
  const { localize } = useLimiLocale();
  const [step, setStep] = useState(5);
  return (
    <div style={{ display: 'grid', width: 'min(100%, 260px)', gap: 16 }}>
      <Progress label={localize("文件处理进度", "File progress")} value={step} max={8} />
      <Toolbar size="sm" style={{ justifyContent: 'center' }}>
        <Button variant="secondary" disabled={step === 0} onClick={() => setStep(0)}>{localize("重置", "Reset")}</Button>
        <Button disabled={step === 8} onClick={() => setStep(step + 1)}>
          {step === 8 ? localize("已完成", "Complete") : localize("处理下一个", "Next file")}
        </Button>
      </Toolbar>
    </div>
  );
}
