import { useLimiLocale, Bubble, MessageList } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  return (
    <MessageList contentMaxWidth={436} maxHeight={175}>
      <Bubble speaker="user">{localize("组件库支持哪些主题？", "What themes are available?")}</Bubble>
      <Bubble>{localize("浅色和深色都支持。", "Light and dark.")}</Bubble>
      <Bubble speaker="user">{localize("如何切换深色主题？", "How do I turn on dark mode?")}</Bubble>
      <Bubble>{localize("在根元素设置", "Set this on the root")} <code>{'data-theme="dark"'}</code>{localize('。', '.')}</Bubble>
      <Bubble speaker="user">{localize("只改局部也可以吗？", "Can I style one section?")}</Bubble>
      <Bubble>{localize("可以，把属性放到对应容器上即可。", "Yes, set the attribute on its container.")}</Bubble>
    </MessageList>
  );
}
