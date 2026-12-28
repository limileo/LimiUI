import { useState } from 'react';
import { useLimiLocale, Bubble, Sender } from '@/components/ui';

export default function SenderExample() {
  const english = useLimiLocale().locale === 'en-US';
  const [message, setMessage] = useState('');
  return (
    <div style={{ width: '100%' }}>
      <div aria-live="polite" style={{ marginBlockEnd: message ? 'var(--limi-space-3)' : 0 }}>
        {message && <Bubble key={message} appear speaker="user">{message}</Bubble>}
      </div>
      <Sender defaultValue={english ? "Suggest a title for this meeting" : "为这次会议拟个标题"} onSubmit={setMessage}
        maxLength={200} prefix={english ? "Shift + Enter for a new line" : "Shift + Enter 换行"} />
    </div>
  );
}
