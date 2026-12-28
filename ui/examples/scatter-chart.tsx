import { useLimiLocale, ScatterChart } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  return (
    <div style={{ width: '100%', maxWidth: 680 }}>
      <ScatterChart
        label={localize("散点图示例", "Scatter chart example")}
        xLabel={localize("并发数", "Concurrency")}
        yLabel={localize("延迟 ms", "Latency (ms)")}
        points={Array.from({ length: 32 }, (_, i) => ({
          x: i + 4,
          y: 70 + i * 4 + ((i * 59) % 71),
          label: localize("样本 ", "Sample ") + (i + 1),
          color: i > 24 ? 'var(--limi-chart-amber)' : 'var(--limi-chart-indigo)',
        }))}
      />
    </div>
  );
}
