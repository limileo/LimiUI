'use client';

import React, { useEffect, useState } from 'react';
import { Button, DatePicker, LimiProvider, SegmentedControl, Switch, useLimiLocale } from 'limiui';
import { Icon } from 'limiui/icons';
import { AIComposer } from 'limiui/blocks';

export default function Demo() {
  const [locale, setLocale] = useState('zh-CN');
  const [dark, setDark] = useState(false);
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }, [locale, dark]);

  return (
    <LimiProvider locale={locale}>
      <Planner setLocale={setLocale} dark={dark} setDark={setDark} />
    </LimiProvider>
  );
}

function Planner({ setLocale, dark, setDark }) {
  const { locale, localize } = useLimiLocale();
  const [date, setDate] = useState('');
  const [note, setNote] = useState('');
  return (
    <main className="planner">
      <div className="preferences">
        <SegmentedControl label={localize('语言', 'Language')} value={locale} onChange={setLocale}
          options={[{ value: 'zh-CN', label: '简体中文' }, { value: 'en-US', label: 'English' }]} />
        <Switch label={localize('深色模式', 'Dark mode')} checked={dark}
          onChange={event => setDark(event.target.checked)} />
      </div>
      <h1>{localize('发布计划', 'Release planner')}</h1>
      <DatePicker aria-label={localize('发布日期', 'Release date')} value={date} onChange={setDate} />
      <AIComposer placeholder={localize('写下本次更新…', 'Describe this release…')} onSubmit={setNote} />
      <div role="status">
        {note ? <p>{date && <time>{date} · </time>}{note}</p>
          : localize('提交后在此预览，数据仅保留在当前页面。', 'Submit to preview. Data stays on this page.')}
      </div>
      <Button variant="secondary" disabled={!note} onClick={() => setNote('')}>
        <Icon name="retry" animated />{localize('清空预览', 'Clear preview')}
      </Button>
    </main>
  );
}
