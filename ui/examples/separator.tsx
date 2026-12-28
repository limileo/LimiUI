import { useLimiLocale, Separator } from '@/components/ui';

export default function SeparatorDemo() {
  const { localize } = useLimiLocale();
  return (
    <div style={{ display: 'grid', gap: 12, width: 'min(100%, 260px)', fontSize: 14 }}>
      <strong style={{ fontWeight: 550 }}>{localize("模型配置", "Model settings")}</strong>
      <Separator />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--limi-fg-muted)' }}>
        <span>{localize("多模态", "Multimodal")}</span>
        <Separator orientation="vertical" decorative />
        <span>{localize("128K 上下文", "128K context")}</span>
      </div>
    </div>
  );
}
