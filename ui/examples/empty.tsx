import { useState } from 'react';
import { useLimiLocale, Button, Empty } from '@/components/ui';

export default function EmptyDemo() {
  const { localize } = useLimiLocale();
  const [filtered, setFiltered] = useState(true);
  return filtered ? (
    <Empty scene="filter" title={localize("没有匹配的项目", "No matching projects")} description={localize("清除筛选后可以查看全部项目。", "Clear filters to see all projects.")}>
      <Button size="sm" variant="secondary" onClick={() => setFiltered(false)}>{localize("清除筛选", "Clear filters")}</Button>
    </Empty>
  ) : (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 12, fontSize: 14 }}>
      <span>{localize("默认项目", "Default project")}</span>
      <Button size="sm" variant="secondary" onClick={() => setFiltered(true)}>{localize("仅看已归档", "Archived only")}</Button>
    </div>
  );
}
