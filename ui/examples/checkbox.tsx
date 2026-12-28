import { useState } from 'react';
import { useLimiLocale, Checkbox } from '@/components/ui';

export default function Example() {
  const { locale, localize } = useLimiLocale();
  const formats = [
    { id: 'text', label: localize('文本', 'Text') },
    { id: 'image', label: localize('图像', 'Images') },
    { id: 'audio', label: localize('音频', 'Audio') },
  ];
  const [chosen, setChosen] = useState(['text']);
  const all = chosen.length === formats.length;
  return (
    <div role="group" aria-label={localize("导出格式", "Export formats")} style={{ width: '100%', maxWidth: 292 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        paddingBottom: 12, borderBottom: '1px solid var(--limi-border-divider)' }}>
        <Checkbox label={localize("全部格式", "All formats")} checked={all} ref={node => {
          if (node) node.indeterminate = !all && chosen.length > 0;
        }} onChange={event => setChosen(event.target.checked ? formats.map(item => item.id) : [])} />
        <span style={{ color: 'var(--limi-fg-muted)', fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>
          {localize("已选", "Selected")} {chosen.length} / {formats.length}
        </span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: locale === 'en-US' ? 'repeat(2, 1fr)' : 'repeat(4, auto)', justifyContent: 'space-between', gap: 12, paddingTop: 12 }}>
        {formats.map(({ id, label }) => (
          <Checkbox key={id} name="formats" value={id} label={label} checked={chosen.includes(id)}
            onChange={event => setChosen(event.target.checked
              ? [...chosen, id] : chosen.filter(item => item !== id))} />
        ))}
        <Checkbox label={localize("视频", "Video")} disabled />
      </div>
    </div>
  );
}
