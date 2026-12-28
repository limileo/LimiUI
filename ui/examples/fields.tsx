import { useState } from 'react';
import { useLimiLocale, Input, InputGroup, Textarea } from '@/components/ui';

export default function FormValidation() {
  const { localize } = useLimiLocale();
  const [name, setName] = useState(localize("生产环境", "Production"));
  const [note, setNote] = useState('');

  return (
    <div style={{ display: 'grid', gap: 14, width: '100%' }}>
      <InputGroup label={localize("密钥名称", "Key name")} placeholder={localize("输入名称", "Enter a name")} value={name}
        onChange={event => setName(event.target.value)}
        error={!name.trim() ? localize("请填写密钥名称", "Enter a key name") : undefined} />
      <Input aria-label={localize("密钥示例", "Example key")} value="sk-•••••••••••••••" readOnly disabled />
      <label style={{ display: 'grid', gap: 6, fontSize: 14 }}>
        {localize("备注", "Notes")}
        <Textarea value={note} rows={2} maxLength={120}
          placeholder={localize("说明这把密钥的用途…", "What is this key for?")}
          onChange={event => setNote(event.target.value)} />
      </label>
    </div>
  );
}
