import { useLimiLocale, RadarChart } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  return (
    <div style={{ width: '100%', maxWidth: 680 }}>
      <RadarChart
        label={localize("雷达图示例", "Radar chart example")}
        data={[
          { label: localize("推理", "Reasoning"), value: 88 },
          { label: localize("写作", "Write"), value: 94 },
          { label: localize("翻译", "Translate"), value: 78 },
          { label: localize("代码", "Code"), value: 91 },
          { label: localize("速度", "Speed"), value: 62 },
          { label: localize("检索", "Search"), value: 86 },
        ]}
      />
    </div>
  );
}
