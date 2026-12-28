import { useState } from 'react';
import { useLimiLocale, DatePicker } from '@/components/ui';

export default function Example() {
  const english = useLimiLocale().locale === 'en-US';
  const [date, setDate] = useState('');
  return (
    <DatePicker aria-label={english ? "Publish date" : "发布日期"} name="publishDate" placeholder={english ? "Pick a publish date" : "选择发布日期"}
      value={date} onChange={setDate} style={{ maxWidth: 320 }} />
  );
}
