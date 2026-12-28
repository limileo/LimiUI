import { useLimiLocale, Tabs } from '@/components/ui';

export default function TabsDemo() {
  const { localize } = useLimiLocale();
  return (
    <div style={{ width: 'min(100%, 280px)' }}>
      <Tabs label={localize("项目用量", "Project usage")} defaultValue="text" items={[
        { value: 'text', label: localize("文本", "Text"), content: localize("本月已生成 128,600 个词元", "128,600 tokens this month") },
        { value: 'image', label: localize("图像", "Images"), content: localize("本月已生成 328 张图片", "328 images this month") },
        { value: 'video', label: localize("视频", "Video"), content: localize("本月已生成 16 段视频", "16 videos this month") },
        { value: 'audio', label: localize("音频", "Audio"), content: localize("暂未开通", "Unavailable"), disabled: true },
      ]} />
    </div>
  );
}
