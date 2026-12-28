import { useLimiLocale, Checkbox, Switch } from '@/components/ui';

export default function Preferences() {
  const { localize } = useLimiLocale();
  return (
    <div style={{ display: 'grid', gap: 18, width: '100%' }}>
      <Switch label={localize("启用流式输出", "Stream responses")} defaultChecked style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }} />
      <Switch label={localize("记录调用日志", "Log requests")} style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }} />
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
        <Checkbox label={localize("文本", "Text")} defaultChecked />
        <Checkbox label={localize("图像", "Images")} />
        <Checkbox label={localize("音频", "Audio")} disabled />
      </div>
    </div>
  );
}
