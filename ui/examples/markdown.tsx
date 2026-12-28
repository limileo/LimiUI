import { useLimiLocale, Markdown } from '@/components/ui';

export default function MarkdownExample() {
  const { localize } = useLimiLocale();
  const answer = [
    localize("### 怎样标记生成状态？", "### How do I show progress?"),
    localize("将 **当前进度** 与 `streaming` 同步。", "Sync **progress** with `streaming`."),
    localize("- 收到首段时显示光标", "- Show a cursor with the first chunk"),
    localize("- 回答结束时移除光标", "- Hide it when the answer is complete"),
    localize("> 开启减少动态效果后，光标保持静止。", "> The cursor stays still with reduced motion."),
  ].join('\n');
  return <Markdown>{answer}</Markdown>;
}
