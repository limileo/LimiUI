import { useState } from 'react';
import { useLimiLocale, Button, Dialog, Prompts, Textarea, Toolbar, Welcome } from '@/components/ui';
import { Icon } from '@/components/ui/icons';

export default function WelcomeExample() {
  const { localize } = useLimiLocale();
  const starters = [
    { label: localize("找灵感", "Brainstorm"), icon: 'note', text: localize("给一家社区书店想三个周末活动，预算不超过 500 元。", "Suggest three weekend events for a local bookstore with a budget of ¥500.") },
    { label: localize("写文案", "Write"), icon: 'edit', text: localize("写一封春日咖啡试饮会邀请函，像约老朋友见面一样自然。", "Write a friendly invitation to a spring coffee tasting.") },
    { label: localize("做总结", "Summarize"), icon: 'file', text: localize("把下面的会议记录整理成三条结论，列出每项待办的负责人和截止时间。", "Summarize these notes in three points. Include an owner and deadline for each task.") },
  ] as const;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [status, setStatus] = useState('');

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      setStatus(localize("已复制", "Copied"));
    } catch {
      setStatus(localize("请选中文字手动复制", "Select the text and copy it manually"));
    }
  }

  return (
    <>
      <Welcome title={localize("你好，我是 Limi", "Hi, I’m Limi")} description={localize("只想好半句？剩下的我们一起想。", "Start with an idea. We’ll work out the rest.")}>
        <Prompts label={localize("选择开场", "Choose a prompt")} items={starters.map(({ label, icon, text }) => ({
          label, value: text, icon: <Icon name={icon} size={15} animated />,
        }))} onSelect={text => {
          setDraft(text);
          setStatus('');
          setOpen(true);
        }} />
      </Welcome>
      <Dialog title={localize("编辑开场白", "Edit prompt")} open={open} onClose={() => setOpen(false)}>
        <Textarea rows={4} aria-label={localize("开场白", "Prompt")} value={draft}
          onChange={e => { setDraft(e.target.value); setStatus(''); }} />
        <Toolbar style={{ marginTop: 16, justifyContent: 'space-between' }}>
          <span role="status" style={{ color: 'var(--limi-fg-muted)' }}>{status}</span>
          <Button disabled={!draft.trim()} onClick={copy}><Icon name="copy" size={16} />{localize("复制开场白", "Copy prompt")}</Button>
        </Toolbar>
      </Dialog>
    </>
  );
}
