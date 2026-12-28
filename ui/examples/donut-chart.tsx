import { useLimiLocale, DonutChart } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  return (
    <div style={{ width: '100%', maxWidth: 680 }}>
      <DonutChart
        label={localize("环形图示例", "Donut chart example")}
        centerLabel={localize("全部请求", "All requests")}
        data={[
          { label: localize("对话", "Chat"), value: 5130 },
          { label: localize("图像", "Images"), value: 2410 },
          { label: localize("视频", "Video"), value: 1560 },
          { label: localize("其他", "Other"), value: 900 },
        ]}
      />
    </div>
  );
}
