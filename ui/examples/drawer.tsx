import { useState } from 'react';
import { useLimiLocale, Button, Drawer, Switch } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>{localize("打开偏好设置", "Open preferences")}</Button>
      <Drawer title={localize("偏好设置", "Preferences")} open={open} onClose={() => setOpen(false)}>
        <div style={{ display: 'grid', gap: 20 }}>
          <Switch defaultChecked label={localize("自动保存", "Autosave")} />
          <Switch label={localize("接收每周摘要", "Weekly summary")} />
          <Button onClick={() => setOpen(false)}>{localize("完成", "Done")}</Button>
        </div>
      </Drawer>
    </>
  );
}
