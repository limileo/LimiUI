import type { LimiLocale } from '@/components/ui';

const key = 'limiui:locale';

function readLocale(): LimiLocale {
  if (typeof window === 'undefined') return 'zh-CN';
  const requested = new URLSearchParams(window.location.search).get('lang');
  if (requested === 'en' || requested === 'zh') return requested === 'en' ? 'en-US' : 'zh-CN';
  try {
    if (localStorage.getItem(key) === 'en-US') return 'en-US';
  } catch { /* Offline documents can use the URL alone. */ }
  return 'zh-CN';
}

// The site initializes its catalogs once per document. The library uses a separate React context.
export const siteLocale = readLocale();
export const isEnglish = siteLocale === 'en-US';
export const siteText = (zh: string, en: string) => isEnglish ? en : zh;
// Recreate the other built-in samples to recognize untouched values in older browser storage.
export const otherSampleText = (zh: string, en: string) => isEnglish ? zh : en;
export const tagline = siteText('为现代数字产品打造的极简 React 组件库', 'A minimal React component library for modern digital products');

export function switchLanguage(locale: LimiLocale) {
  if (locale === siteLocale) return;
  const url = new URL(window.location.href);
  url.searchParams.set('lang', locale === 'en-US' ? 'en' : 'zh');
  try { localStorage.setItem(key, locale); } catch { /* URL fallback */ }
  window.location.assign(url);
}
