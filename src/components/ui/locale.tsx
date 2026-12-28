'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { english } from './messages';

export type LimiLocale = 'zh-CN' | 'en-US';
export type LimiMessages = Partial<Record<keyof typeof english, string>>;

function createLocale(locale: LimiLocale, messages?: LimiMessages) {
  function t(key: keyof typeof english, ...args: (string | number)[]) {
    const text = messages?.[key] ?? (locale === 'en-US' ? english[key] : key);
    return args.length ? text.replace(/\{(\d+)\}/g, (match, index) => String(args[Number(index)] ?? match)) : text;
  }
  /** Select authored labels without translating user-provided content. */
  function localize(zh: string, en: string) {
    return locale === 'en-US' ? en : zh;
  }
  return { locale, t, localize };
}

const LocaleContext = /* @__PURE__ */ createContext(/* @__PURE__ */ createLocale('zh-CN'));

export type LimiProviderProps = {
  locale?: LimiLocale;
  messages?: LimiMessages;
  children: ReactNode;
};

/** Applies to built-in labels in this React subtree, including blocks and dialogs. */
export function LimiProvider({ locale, messages, children }: LimiProviderProps) {
  const parent = useContext(LocaleContext);
  const value = useMemo(() => createLocale(locale ?? parent.locale, messages), [locale, messages, parent.locale]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLimiLocale() {
  return useContext(LocaleContext);
}
