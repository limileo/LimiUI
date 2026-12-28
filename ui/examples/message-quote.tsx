import { useState } from 'react';
import { useLimiLocale, Button, MessageQuote } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  const [quoted, setQuoted] = useState(true);
  return quoted
    ? <MessageQuote label={localize("引用助手", "Quote assistant")} text={localize("把搜索入口移到顶部可以节省一次点击。", "Moving search to the top saves a click.")} onRemove={() => setQuoted(false)} />
    : <Button size="sm" variant="soft" onClick={() => setQuoted(true)}>{localize("重新引用", "Quote again")}</Button>;
}
