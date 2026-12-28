import { useState } from 'react';
import { useLimiLocale, Button, Tooltip } from '@/components/ui';

export default function TooltipDemo() {
  const { localize } = useLimiLocale();
  const [pinned, setPinned] = useState(false);
  return (
    <Tooltip content={pinned ? localize("取消固定到顶部", "Unpin this chat") : localize("将此对话固定到顶部", "Pin this chat")}>
      <Button variant="secondary" aria-pressed={pinned} onClick={() => setPinned(!pinned)}>
        <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill={pinned ? 'currentColor' : 'none'}
          stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round">
          <path d="M6 3h12l-2 3v5l3 3v2H5v-2l3-3V6ZM12 16v6" />
        </svg>
        {pinned ? localize("已置顶", "Pinned") : localize("置顶", "Pin")}
      </Button>
    </Tooltip>
  );
}
