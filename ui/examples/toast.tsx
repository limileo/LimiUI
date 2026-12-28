import { useState } from 'react';
import { useLimiLocale, Button, Toast } from '@/components/ui';

export default function ToastDemo() {
  const { localize } = useLimiLocale();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>{localize("保存设置", "Save settings")}</Button>
      <Toast open={open} tone="success" onClose={() => setOpen(false)}>{localize("设置已保存", "Settings saved")}</Toast>
    </>
  );
}
