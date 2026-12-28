import { useLimiLocale, RankChart } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  return (
    <div style={{ width: '100%', maxWidth: 680 }}>
      <RankChart
        label={localize("排行图示例", "Rank chart example")}
        data={[
          { label: localize("自然搜索", "Organic search"), value: 8640 },
          { label: localize("直接访问", "Direct"), value: 6750 },
          { label: localize("社区分享", "Community"), value: 4190 },
          { label: localize("内容推荐", "Referrals"), value: 2810 },
          { label: localize("其他", "Other"), value: 1350 },
        ]}
      />
    </div>
  );
}
