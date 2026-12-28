import { useLimiLocale, LineChart } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  return (
    <div style={{ width: '100%', maxWidth: 680 }}>
      <LineChart
        label={localize("折线图示例", "Line chart example")}
        labels={[localize("周一", "Mon"), localize("周二", "Tue"), localize("周三", "Wed"), localize("周四", "Thu"), localize("周五", "Fri"), localize("周六", "Sat"), localize("周日", "Sun")]}
        series={[
          { name: localize("新增", "New"), values: [138, 210, 175, 290, 230, 315, 372] },
          { name: localize("激活", "Active"), values: [84, 142, 98, 180, 126, 174, 260] },
        ]}
      />
    </div>
  );
}
