import { useLimiLocale, Citation } from '@/components/ui';

export default function CitationExample() {
  const { localize } = useLimiLocale();
  return (
    <p style={{ margin: 0, fontSize: 14, lineHeight: 2 }}>
      {localize("选中状态使用纯黑", "Selections use black")}
      <Citation previewOnHover index={1} title={localize("高亮色", "Highlight")} description={localize("浅色主题使用纯黑，深色主题反白。", "Black in light mode and white in dark mode.")} />
      {localize("，折叠面板的过渡时长为 280 ms", ". Panels expand in 280 ms")}
      <Citation previewOnHover index={2} title={localize("动效时长", "Duration")} description={localize("使用标准缓动曲线，支持中途反向。", "Use standard easing and allow reversals.")} />{localize('。', '.')}
    </p>
  );
}
