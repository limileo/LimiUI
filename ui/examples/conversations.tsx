import { useState } from 'react';
import { useLimiLocale, Conversations } from '@/components/ui';

export default function ConversationsExample() {
  const { localize } = useLimiLocale();
  const [active, setActive] = useState('notes');
  const [pins, pin] = useState<string[]>(['research']);
  return (
    <Conversations
      value={active}
      onPin={(id, p) => pin(p ? [...pins, id] : pins.filter((x) => x !== id))}
      onChange={setActive}
      items={[
        { value: 'notes', group: localize("今天", "Today"), pinned: pins.includes('notes'), label: localize("周会纪要与待办", "Weekly notes and tasks") },
        { value: 'research', group: localize("昨天", "Yesterday"), pinned: pins.includes('research'), label: localize("整理用户访谈", "Review interviews") },
        { value: 'launch', group: localize("昨天", "Yesterday"), pinned: pins.includes('launch'), label: localize("新品发布会邀请函", "Launch invitations") },
      ]}
    />
  );
}
