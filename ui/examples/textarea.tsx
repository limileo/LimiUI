import { useState } from 'react';
import { useLimiLocale, Textarea } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  const [memo, setMemo] = useState('');
  return (
    <div style={{ display: 'grid', width: '100%', textAlign: 'right' }}>
      <Textarea value={memo} onChange={e => setMemo(e.target.value)} rows={3}
        aria-label={localize("备注", "Notes")} placeholder={localize("写下备注…", "Add a note…")} maxLength={120} />
      <small className="limi-control-note" data-compact="true">{memo.length} / 120</small>
    </div>
  );
}
