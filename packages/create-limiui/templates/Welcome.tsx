import { useState } from 'react';
import { Button, useLimiLocale } from 'limiui';

export default function Welcome() {
  const { localize } = useLimiLocale();
  const [count, setCount] = useState(0);
  return (
    <section className="stack">
      <h1>{localize('欢迎使用 LimiUI', 'Welcome to LimiUI')}</h1>
      <p>{localize('编辑 Welcome.tsx，开始设计第一个页面。', 'Edit Welcome.tsx to build your first page.')}</p>
      <div className="controls">
        <Button onClick={() => setCount(value => value + 1)}>
          {localize('点击次数', 'Clicks')} <span aria-live="polite">{count}</span>
        </Button>
        <Button variant="secondary" disabled={!count} onClick={() => setCount(0)}>
          {localize('重置', 'Reset')}
        </Button>
      </div>
    </section>
  );
}
