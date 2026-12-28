import { useLimiLocale } from '@/components/ui';
import { useState } from 'react';
import { SourceViewer } from '@/components/ui/blocks';

export default function SourcesExample() {
  const { localize } = useLimiLocale();
  const [selected, select] = useState('1');
  return <SourceViewer selected={selected} onSelect={select} items={[
    { id: '1', title: localize("访谈记录 02", "Interview 02"), excerpt: localize("我翻了几层菜单才找到搜索。", "I had to dig through menus to find search.") },
    { id: '2', title: localize("访谈记录 05", "Interview 05"), excerpt: localize("搜索入口可以直接放在顶部吗？", "Could you move search to the top?") },
  ]} />;
}
