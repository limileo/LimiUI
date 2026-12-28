'use client';

import { useEffect, useState } from 'react';
import { LimiProvider, SegmentedControl, Switch } from 'limiui';
import Screen from './__SCREEN__';

export default function App() {
  const [locale, setLocale] = useState<'zh-CN' | 'en-US'>('__LOCALE__');
  const [dark, setDark] = useState(false);
  const zh = locale === 'zh-CN';
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }, [locale, dark]);

  return (
    <LimiProvider locale={locale}>
      <main className="starter">
        <header className="toolbar">
          <strong>LimiUI</strong>
          <div className="controls">
            <SegmentedControl label={zh ? '语言' : 'Language'} value={locale}
              onChange={value => setLocale(value === 'zh-CN' ? value : 'en-US')}
              options={[{ value: 'zh-CN', label: '简体中文' }, { value: 'en-US', label: 'English' }]} />
            <Switch label={zh ? '深色模式' : 'Dark mode'} checked={dark}
              onChange={event => setDark(event.target.checked)} />
          </div>
        </header>
        <Screen />
      </main>
    </LimiProvider>
  );
}
