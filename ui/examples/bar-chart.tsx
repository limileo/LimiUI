import { useLimiLocale, BarChart } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  return (
    <div style={{ width: '100%', maxWidth: 680 }}>
      <BarChart
        label={localize("柱状图示例", "Bar chart example")}
        stacked
        labels={[localize("周一", "Mon"), localize("周二", "Tue"), localize("周三", "Wed"), localize("周四", "Thu"), localize("周五", "Fri"), localize("周六", "Sat"), localize("周日", "Sun")]}
        series={[
          { name: localize("新购", "New"), values: [46, 92, 77, 129, 132, 81, 148] },
          { name: localize("续费", "Renewals"), values: [36, 67, 45, 64, 84, 66, 76] },
          { name: localize("增购", "Upgrades"), values: [18, 32, 24, 39, 53, 22, 54] },
        ]}
      />
    </div>
  );
}
