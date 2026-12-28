import { useLimiLocale, Select } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  return (
    <Select aria-label={localize("模型类型", "Model type")} defaultValue="all">
      <option value="all">{localize("全部模型", "All models")}</option>
      <option value="chat">{localize("对话模型", "Chat")}</option>
      <option value="image">{localize("图像生成", "Image generation")}</option>
      <option value="video">{localize("视频生成", "Video generation")}</option>
    </Select>
  );
}
