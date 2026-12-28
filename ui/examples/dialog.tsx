import { useState } from 'react';
import { useLimiLocale, Button, Dialog, InputGroup, Toolbar } from '@/components/ui';

export default function CreateProject() {
  const { localize } = useLimiLocale();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [saved, setSaved] = useState('');

  return (
    <>
      <div style={{ display: 'grid', justifyItems: 'center', textAlign: 'center' }}>
        <Button onClick={() => { setName(''); setOpen(true); }}>
          <span aria-hidden>＋</span> {localize("新建项目", "New project")}
        </Button>
        <p role="status" className="limi-control-note">{saved && localize("已创建 ", "Created ") + saved}</p>
      </div>
      <Dialog title={localize("新建项目", "New project")} description={localize("示例仅保存在当前页面。", "Saved on this page only.")}
        open={open} onClose={() => setOpen(false)}>
        <form onSubmit={e => {
          e.preventDefault();
          setSaved(name.trim());
          setOpen(false);
        }}>
          <InputGroup label={localize("项目名称", "Project name")} placeholder={localize("输入项目名称", "Enter a name")} maxLength={32}
            value={name} onChange={e => setName(e.target.value)} />
          <Toolbar size="lg" style={{ marginTop: 24, justifyContent: 'end' }}>
            <Button variant="secondary" onClick={() => setOpen(false)}>{localize("取消", "Cancel")}</Button>
            <Button type="submit" disabled={!name.trim()}>{localize("创建", "Create")}</Button>
          </Toolbar>
        </form>
      </Dialog>
    </>
  );
}
