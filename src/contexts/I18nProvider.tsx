import { useState, useEffect, useCallback, type ReactNode } from 'react';
import { translations, type Locale } from '../data/translations';
import { I18nContext } from './I18nContext';

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    if (typeof window === 'undefined') return 'en';
    const stored = localStorage.getItem('portfolio-locale');
    if (stored === 'en' || stored === 'ur') return stored;
    return 'en';
  });

  const dir = locale === 'ur' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.setAttribute('lang', locale);
    document.documentElement.setAttribute('dir', dir);
    localStorage.setItem('portfolio-locale', locale);
  }, [locale, dir]);

  const setLocale = (l: Locale) => setLocaleState(l);

  const t = useCallback(
    (key: string): string => {
      return translations[locale]?.[key] ?? translations.en[key] ?? key;
    },
    [locale],
  );

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}
