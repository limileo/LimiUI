import { useLimiLocale, Heatmap } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  return (
    <div style={{ width: '100%', maxWidth: 680 }}>
      <Heatmap
        label={localize("热力图示例", "Heatmap example")}
        columns={['00', '03', '06', '09', '12', '15', '18', '21']}
        rows={[localize("一", "Mon"), localize("二", "Tue"), localize("三", "Wed"), localize("四", "Thu"), localize("五", "Fri"), localize("六", "Sat"), localize("日", "Sun")].map((label, i) => ({
          label,
          values: [22, 13, 42, 113, 84, 135, 76, 58].map((v, j) =>
            Math.round(v * (0.55 + ((i * 7 + j * 3) % 9) / 12)),
          ),
        }))}
      />
    </div>
  );
}
