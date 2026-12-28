import { useLimiLocale, ActivityCalendar } from '@/components/ui';

// 以自然日为单位的示例数据，实际接入时替换为接口返回的日期和用量。
export const tokenActivity = Array.from({ length: 366 }, (_, i) => {
  const date = new Date(Date.UTC(2024, 0, i + 1)).toISOString().slice(0, 10);
  const sample = (i * 97 + i * i * 31 + 47) % 277 / 277;
  const peak = (center: number, width: number) => Math.exp(-(((i - center) / width) ** 2));
  const scale = 0.16 + 0.53 * peak(177, 6) + 0.33 * peak(215, 9) + 0.88 * peak(320, 40);
  const value = i < 105 || sample < (i < 144 ? 0.6 : 0.12) ? 0 : Math.round(scale * sample * 96000);
  return { date, value };
});

export default function Example() {
  const { localize } = useLimiLocale();
  return <ActivityCalendar className="squircle" label={localize("Token 活动", "Token activity")} year={2024} data={tokenActivity} />;
}
