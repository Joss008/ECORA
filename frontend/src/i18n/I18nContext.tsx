import React, { createContext, useContext, useState, useMemo } from 'react';
import type { Locale } from '../types/ecora';
import { es, type TranslationDictionary } from './locales/es';
import { en } from './locales/en';

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: TranslationDictionary;
}

const dictionaries: Record<Locale, TranslationDictionary> = { es, en };

const I18nContext = createContext<I18nContextValue>({
  locale: 'es',
  setLocale: () => undefined,
  t: es,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    const saved = localStorage.getItem('ecora_locale');
    return saved === 'en' ? 'en' : 'es';
  });

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    localStorage.setItem('ecora_locale', next);
    document.documentElement.lang = next;
  };

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      t: dictionaries[locale],
    }),
    [locale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useTranslation() {
  return useContext(I18nContext);
}
