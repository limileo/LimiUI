import { Listbox } from '../src/components/ui/listbox';
import { siteLocale, siteText, switchLanguage } from './language';

function EnglishFlag() {
  return <svg width="18" height="12" viewBox="0 0 38 26" aria-hidden="true">
    <rect width="38" height="26" fill="#fff" />
    <path stroke="#df1837" strokeWidth="2" d="M0 1h38M0 5h38M0 9h38M0 13h38M0 17h38M0 21h38M0 25h38" />
    <rect width="17" height="14" fill="#2952ab" />
    {Array.from({ length: 9 }, (_, row) => Array.from({ length: 6 - row % 2 }, (_, col) =>
      <circle key={row + '-' + col} cx={1.5 + (col + row % 2 / 2) * 2.8} cy={1 + row * 1.5} r=".58" fill="white" />))}
  </svg>;
}

function ChineseFlag() {
  const star = 'M0-1 .225-.31 .951-.31 .363.118 .588.809 0 .382-.588.809-.363.118-.951-.31-.225-.31Z';
  return <svg width="18" height="12" viewBox="0 0 30 20" aria-hidden="true" fill="#ffdf00">
    <rect width="30" height="20" fill="#e50825" />
    <path d={star} transform="translate(5 5) scale(3)" />
    <path d={star} transform="translate(10 2) rotate(239)" />
    <path d={star} transform="translate(12 4) rotate(262)" />
    <path d={star} transform="translate(12 7) rotate(286)" />
    <path d={star} transform="translate(10 9) rotate(309)" />
  </svg>;
}

const languages = [
  { id: 'en-US', lang: 'en-US', name: 'English', icon: <EnglishFlag /> },
  { id: 'zh-CN', lang: 'zh-CN', name: '简体中文', icon: <ChineseFlag /> },
] as const;

export function LanguagePicker() {
  const current = languages.find(item => item.id === siteLocale)!;
  const label = siteText('切换语言', 'Change language');
  return <div className="language-picker">
    <Listbox items={languages} value={siteLocale} label={label}
      onChange={id => {
        const next = languages.find(item => item.id === id);
        if (next) switchLanguage(next.id);
      }}
      trigger={{
        className: 'language-toggle squircle',
        'aria-label': label + ' · ' + current.name,
        children: <>
          <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 5.5h14M9 2v3.5M5.5 9c1 3 3.2 5.5 6.5 7.1M13.3 5.5C12.5 10 9 15 3 18M12 22l4.8-12 4.8 12M13.6 18h6.4" />
          </svg>
          <span>{current.name}</span>
        </>,
      }} />
  </div>;
}
