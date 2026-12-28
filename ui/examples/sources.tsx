import { useState } from 'react';
import { useLimiLocale, Sources } from '@/components/ui';

export default function SourcesExample() {
  const { localize } = useLimiLocale();
  const items = [
    { id: 'motion', title: localize("动效规范", "Motion guidelines"), description: localize("LimiUI · 状态切换", "LimiUI · Transitions"),
      excerpt: localize("折叠内容按实际高度过渡，切换时长为 280 ms。", "Panels animate to their actual height in 280 ms.") },
    { id: 'access', title: localize("键盘操作", "Keyboard access"), description: localize("LimiUI · 可访问性", "LimiUI · Accessibility"),
      excerpt: localize("收起时立即将隐藏内容移出 Tab 顺序。", "Remove hidden content from the tab order as soon as it collapses.") },
  ];
  const [selected, setSelected] = useState('');
  const source = items.find(item => item.id === selected);
  return (
    <div style={{ width: '100%' }}>
      <Sources items={items} onSelect={setSelected} />
      <p aria-live="polite" className="limi-control-note"
        style={{ fontSize: 13, paddingInline: 'var(--limi-row-inset-sm)' }}>{source?.excerpt}</p>
    </div>
  );
}
