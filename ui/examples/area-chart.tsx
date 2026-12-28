import { useLimiLocale, AreaChart } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  return (
    <div style={{ width: '100%', maxWidth: 680 }}>
      <AreaChart
        label={localize("面积图示例", "Area chart example")}
        labels={[localize("1 月", "Jan"), localize("2 月", "Feb"), localize("3 月", "Mar"), localize("4 月", "Apr"), localize("5 月", "May"), localize("6 月", "Jun")]}
        series={[
          { name: localize("今年", "This year"), values: [80, 145, 122, 224, 182, 286] },
          { name: localize("去年", "Last year"), values: [45, 88, 72, 140, 105, 136], dashed: true },
        ]}
      />
    </div>
  );
}
