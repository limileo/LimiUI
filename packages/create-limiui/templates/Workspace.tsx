import { useEffect, useRef, useState } from 'react';
import { Button, Card, useLimiLocale } from 'limiui';
import { AIComposer } from 'limiui/blocks';

type Turn = { id: number; message: string; state: 'pending' | 'ready' | 'stopped' };

export default function Workspace() {
  const { localize: t } = useLimiLocale();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState('');
  const nextId = useRef(0);
  const last = turns.at(-1);
  const pending = last?.state === 'pending' ? last.id : null;
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns]);

  // Replace the simulated reply with a call to your server.
  useEffect(() => {
    if (pending === null) return;
    const timer = setTimeout(() => {
      setTurns(rows => rows.map(row => row.id === pending && row.state === 'pending'
        ? { ...row, state: 'ready' } : row));
    }, 1200);
    return () => clearTimeout(timer);
  }, [pending]);

  function send(message: string) {
    if (pending !== null || !message.trim()) return;
    const id = ++nextId.current;
    setDraft('');
    setTurns(rows => [...rows, { id, message, state: 'pending' }]);
  }

  return (
    <section className="stack">
      <div className="toolbar">
        <h1>{t('AI 工作台', 'AI workspace')}</h1>
        <Button variant="secondary" disabled={!turns.length && !draft}
          onClick={() => { setTurns([]); setDraft(''); }}>
          {t('新建对话', 'New chat')}
        </Button>
      </div>
      <Card className="stack">
        <div className="history" ref={log} role="log" aria-label={t('对话记录', 'Conversation')}>
          {!turns.length && (
            <div className="stack">
              <h2>{t('今天的目标是什么？', 'What is your goal today?')}</h2>
              <div className="controls">
                {[t('发布新版本', 'Launch a release'), t('设计团队看板', 'Design a team dashboard')].map(text =>
                  <Button key={text} variant="secondary" onClick={() => setDraft(text)}>{text}</Button>)}
              </div>
            </div>
          )}
          {turns.map(row => (
            <article key={row.id}>
              <strong>{t('你', 'You')}</strong>
              <p>{row.message}</p>
              <strong>{t('助手', 'Assistant')}</strong>
              <p>{row.state === 'pending' ? t('正在整理…', 'Preparing…') : row.state === 'stopped'
                ? t('已停止', 'Stopped')
                : t('先为「' + row.message + '」写一条验收标准，再列出今天能完成的第一步。',
                    'Define success for “' + row.message + '”, then pick one step you can finish today.')}</p>
            </article>
          ))}
        </div>
        <AIComposer value={draft} onChange={setDraft} onSubmit={send} loading={pending !== null}
          onCancel={() => setTurns(rows => rows.map(row => row.id === pending ? { ...row, state: 'stopped' } : row))}
          placeholder={t('输入你的目标…', 'Describe your goal…')} />
      </Card>
      <p>{t('本地模拟回复，消息只保留在当前页面。', 'Simulated replies. Messages stay on this page.')}</p>
    </section>
  );
}
