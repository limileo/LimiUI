import { useLimiLocale, Bubble } from '@/components/ui';

export default function BubbleExample() {
  const { localize } = useLimiLocale();
  return (
    <div style={{ display: 'grid', alignContent: 'start', gap: 12, width: '100%', minHeight: 140 }}>
      <Bubble speaker="user">{localize("帮我整理会议记录。", "Summarize the meeting notes.")}</Bubble>
      <Bubble summary={localize("整理出 2 项待办", "2 action items")}>
        <div>{localize("周三确认排期", "Confirm dates on Wednesday")}</div>
        <div>{localize("周五评审原型", "Review the prototype on Friday")}</div>
      </Bubble>
    </div>
  );
}
