import { useState } from 'react';
import { useLimiLocale, SuggestionBanner, Button } from '@/components/ui';

export default function SuggestionBannerExample() {
  const { localize } = useLimiLocale();
  const [active, set] = useState(false);
  const [visible, show] = useState(true);
  return (
    <div style={{ display: 'grid', gap: 12, width: '100%' }}>
      <div>{active ? localize("☐ 整理访谈记录", "☐ Review interviews") : localize("整理访谈记录", "Summarize interviews")}</div>
      {visible ? (
        <SuggestionBanner
          title={localize("将这行笔记转为待办", "Turn this note into a task")}
          description={localize("只修改本页，不会通知其他人。", "Only on this page. No one will be notified.")}
          applied={active}
          onApply={() => set(true)}
          onDismiss={() => show(false)}
          onUndo={() => set(false)}
        />
      ) : (
        <Button variant="soft" onClick={() => show(true)}>
          {localize("重新显示建议", "Show suggestion")}
        </Button>
      )}
    </div>
  );
}
