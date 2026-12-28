import { useState } from 'react';
import { useLimiLocale, Button, Input, MessageActions } from '@/components/ui';

export default function MessageActionsExample() {
  const { localize } = useLimiLocale();
  const titles = [localize("春日漫游指南", "Spring travel guide"), localize("在春天，重新认识这座城", "Rediscover the city this spring")];
  const [title, setTitle] = useState(titles[0]);
  const [draft, setDraft] = useState<string | null>(null);
  if (draft !== null) {
    return (
      <form style={{ display: 'grid', gap: 8, width: '100%' }}
        onSubmit={event => { event.preventDefault(); setTitle(draft.trim()); setDraft(null); }}>
        <Input aria-label={localize("标题", "Title")} value={draft} onChange={event => setDraft(event.target.value)} />
        <div style={{ display: 'flex', gap: 8 }}>
          <Button type="submit" disabled={!draft.trim()}>{localize("保存", "Save")}</Button>
          <Button type="button" variant="ghost" onClick={() => setDraft(null)}>{localize("取消", "Cancel")}</Button>
        </div>
      </form>
    );
  }
  return (
    <div style={{ display: 'grid', gap: 8, justifyItems: 'start', maxWidth: '100%' }}>
      <span aria-live="polite" style={{ overflowWrap: 'anywhere' }}>{title}</span>
      <MessageActions text={title} onRetry={() => setTitle(title === titles[0] ? titles[1] : titles[0])}
        onEdit={() => setDraft(title)} />
    </div>
  );
}
