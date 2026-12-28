import { useLimiLocale } from '@/components/ui';
import { UsageDashboard } from '@/components/ui/blocks';

export default function UsageExample() {
  const { localize } = useLimiLocale();
  const rows = Array.from({ length: 18 }, (_, i) => ({
    id: String(i), name: ['Limi','Nova','Echo'][i % 3] + ' ' + (Math.floor(i / 3) + 1),
    type: [localize("对话", "Chat"),localize("图像", "Images"),localize("视频", "Video")][i % 3], requests: (i * 743 + 381) % 7000, latency: 120 + i * 10, available: i !== 7,
  }));
  return <UsageDashboard rows={rows} onExport={selected => {
    const link = document.createElement('a');
    link.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(selected, null, 2));
    link.download = 'usage.json';
    link.click();
  }} />;
}
