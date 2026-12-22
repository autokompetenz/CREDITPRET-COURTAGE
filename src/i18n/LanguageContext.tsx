import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { LANGUAGES, LanguageCode, LanguageMeta, Translations } from './types';
import { fr } from './locales/fr';
import { de } from './locales/de';
import { it } from './locales/it';
import { pt } from './locales/pt';
import { es } from './locales/es';
import { et } from './locales/et';
import { lt } from './locales/lt';
import { sk } from './locales/sk';
import { sl } from './locales/sl';
import { en } from './locales/en';
import { he } from './locales/he';

const STORAGE_KEY = 'creditpret_courtage_lang_v1';

const LOCALES: Record<LanguageCode, Translations> = {
  fr,
  de,
  it,
  pt,
  es,
  et,
  lt,
  sk,
  sl,
  en,
  he,
};

function isValidLanguageCode(value: unknown): value is LanguageCode {
  return typeof value === 'string' && LANGUAGES.some((item) => item.code === value);
}

function getInitialLanguage(): LanguageCode {
  if (typeof window === 'undefined') return 'fr';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isValidLanguageCode(saved)) return saved;
  } catch {
    // Ignore storage errors in restricted contexts
  }
  return 'fr';
}

interface LanguageContextValue {
  lang: LanguageCode;
  meta: LanguageMeta;
  t: Translations;
  setLang: (code: LanguageCode) => void;
  formatCurrency: (amount: number, decimals?: number) => string;
  formatNumber: (value: number, decimals?: number) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<LanguageCode>(getInitialLanguage);

  const meta = useMemo(
    () => LANGUAGES.find((item) => item.code === lang) ?? LANGUAGES[0],
    [lang]
  );

  const t = LOCALES[lang];

  const setLang = useCallback((code: LanguageCode) => {
    setLangState(code);
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;
    document.title = t.meta.title;

    const descriptionMeta = document.querySelector('meta[name="description"]');
    if (descriptionMeta) {
      descriptionMeta.setAttribute('content', t.meta.description);
    }
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', t.meta.title);
    }
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) {
      ogDesc.setAttribute('content', t.meta.description);
    }
  }, [meta, t]);

  const formatCurrency = useCallback(
    (amount: number, decimals = 0) => {
      return new Intl.NumberFormat(meta.intlLocale, {
        style: 'currency',
        currency: 'EUR',
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(amount);
    },
    [meta.intlLocale]
  );

  const formatNumber = useCallback(
    (value: number, decimals = 0) => {
      return new Intl.NumberFormat(meta.intlLocale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(value);
    },
    [meta.intlLocale]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      meta,
      t,
      setLang,
      formatCurrency,
      formatNumber,
    }),
    [lang, meta, t, setLang, formatCurrency, formatNumber]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
