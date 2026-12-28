import { useState } from 'react';
import { useLimiLocale, PermissionPicker, type PermissionMode } from '@/components/ui';

export default function PermissionExample() {
  const english = useLimiLocale().locale === 'en-US';
  const [mode, set] = useState<PermissionMode>('read-only');
  return <div style={{ display: 'grid', justifyItems: 'center', gap: 10 }}>
    <PermissionPicker value={mode} onChange={set} allowFullAccess/>
    <small role="status" style={{ color: 'var(--limi-fg-muted)' }}>
      {{ 'read-only': (english ? "View files without editing" : "只查看，不修改文件"), workspace: (english ? "Edit files in this project only" : "仅编辑项目内的文件"), 'full-access': (english ? "Access external files and the network" : "允许访问项目外的文件和网络") }[mode]}
    </small>
  </div>;
}
