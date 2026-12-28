import { useState } from 'react';
import { useLimiLocale, InputGroup } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  const [name, setName] = useState(localize("设计系统", "Design system"));
  return (
    <div style={{ width: '100%' }}>
      <InputGroup label={localize("项目名称", "Project name")} placeholder={localize("输入名称", "Enter a name")} value={name}
        onChange={e => setName(e.target.value)} error={name.trim() ? undefined : localize("请填写项目名称", "Enter a project name")} />
    </div>
  );
}
