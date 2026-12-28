import { useLimiLocale, FunnelChart } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  return (
    <div style={{ width: '100%', maxWidth: 680 }}>
      <FunnelChart
        label={localize("漏斗图示例", "Funnel chart example")}
        data={[
          { label: localize("访问", "Visits"), value: 8240 },
          { label: localize("注册", "Signups"), value: 5320 },
          { label: localize("激活", "Active"), value: 2960 },
          { label: localize("订阅", "Paid"), value: 1320 },
        ]}
      />
    </div>
  );
}
