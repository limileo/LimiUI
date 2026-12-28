import { useState } from 'react';
import { InlineEdit, useLimiLocale } from '@/components/ui';

export default function InlineEditExample() {
  const { locale, t, localize } = useLimiLocale();
  const [value, set] = useState(localize(
    '我们将会在下周进行一次用户访谈。\n本次访谈的主要目标是了解大家的协作习惯。',
    'We are going to interview users next week.\nWe want to learn how teams collaborate.',
  ));
  return (
    <InlineEdit
      value={value}
      onChange={set}
      rows={4}
      onRewrite={(text, action) => {
        if (locale === 'en-US') return action === t('精简')
          ? text.replace('are going to', 'will').replace('want to learn', 'study')
          : text.replace('We are going to', 'We plan to').replace('learn how', 'understand how');
        return action === t('精简')
          ? text.replace(/将会|进行一次|本次访谈的主要目标是/g, (s) => (s === '进行一次' ? '开展' : ''))
          : text.replace('我们将会', '我们计划').replace('了解大家', '深入了解团队成员');
      }}
    />
  );
}
