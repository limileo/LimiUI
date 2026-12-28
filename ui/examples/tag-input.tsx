import { useState } from 'react';
import { useLimiLocale, TagInput } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  const [tags, setTags] = useState(['React', localize("设计", "Design")]);
  return <TagInput label={localize("项目标签", "Project tags")} placeholder={localize("回车添加", "Enter to add")} value={tags} onChange={setTags} />;
}
