import { useLimiLocale, Sparkline } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  return (
    <div style={{ width: '100%', maxWidth: 240 }}>
      <Sparkline
        label={localize("迷你趋势图示例", "Sparkline example")}
        height={64}
        color="var(--limi-chart-jade)"
        values={[8, 9, 6, 10, 9, 15, 12, 16, 21, 14, 19, 18, 24, 23, 27]}
      />
    </div>
  );
}
