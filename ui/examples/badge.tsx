import { useLimiLocale, Badge } from '@/components/ui';

export default function Badges() {
  const { localize } = useLimiLocale();
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, maxWidth: 236, justifyContent: 'center' }}>
      <Badge tone="success">{localize("已启用", "Enabled")}</Badge>
      <Badge tone="info">{localize("运行中", "Running")}</Badge>
      <Badge>{localize("未启用", "Off")}</Badge>
      <Badge tone="warning">{localize("待审核", "Pending")}</Badge>
      <Badge tone="danger">{localize("已失效", "Expired")}</Badge>
      <Badge tone="recommended">{localize("推荐", "Featured")}</Badge>
    </div>
  );
}
