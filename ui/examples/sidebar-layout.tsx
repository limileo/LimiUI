import { useState } from 'react';
import { useLimiLocale, SidebarLayout } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  const sections = [localize('项目', 'Projects'), localize('成员', 'Members'), localize('设置', 'Settings')];
  const [current, setCurrent] = useState(0);
  return (
    <SidebarLayout embedded collapsible label={localize("导航", "Menu")} width="clamp(108px, 38%, 160px)" sidebar={
      <nav aria-label={localize("项目中心", "Workspace")} style={{ display: 'grid', gap: 4, padding: 8 }}>
        {sections.map((name, index) => (
          <button key={name} type="button" className="squircle limi-interactive" aria-pressed={current === index}
            style={{ padding: 6, border: 0, color: current === index ? 'var(--limi-highlight)' : 'var(--limi-fg-muted)',
              fontWeight: 500, background: current === index ? 'var(--limi-soft)' : 'none', cursor: 'pointer' }}
            onClick={() => setCurrent(index)}>{name}</button>
        ))}
      </nav>
    } className="squircle">
      <div style={{ padding: 14 }}>
        <strong>{localize(`${sections[current]}概览`, `${sections[current]} overview`)}</strong>
        {[100, 85, 65].map(size => <div key={size} style={{ marginTop: 10, width: size + '%', height: 7, background: 'var(--limi-line)' }} />)}
      </div>
    </SidebarLayout>
  );
}
