import { useState } from 'react';
import { useLimiLocale, MemoryChips, type MemoryItem } from '@/components/ui';

export default function MemoryChipsExample() {
  const { localize } = useLimiLocale();
  const [items, set] = useState<MemoryItem[]>([
    { id: '1', text: localize("优先使用中文", "Prefer English"), scope: 'persistent', source: localize("用户设置", "Preferences") },
    { id: '2', text: localize("结论不超过三行", "Keep summaries to three lines"), scope: 'session' },
  ]);
  return <MemoryChips items={items} onChange={set} />;
}
