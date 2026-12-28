import { useState } from 'react';
import { useLimiLocale, Breadcrumb, Button } from '@/components/ui';

export default function BreadcrumbDemo() {
  const { localize } = useLimiLocale();
  const path = [{ label: localize("工作台", "Home") }, { label: localize("我的项目", "Projects") }, { label: localize("文档助手", "Docs") }];
  const [level, setLevel] = useState(path.length - 1);
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 12 }}>
      <Breadcrumb items={path.slice(0, level + 1)} onSelect={setLevel} />
      {level < path.length - 1 && (
        <Button variant="soft" size="sm" onClick={() => setLevel(level + 1)}>
          {path[level + 1].label} →
        </Button>
      )}
    </div>
  );
}
