import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { LANGUAGES, LanguageCode } from '../i18n/types';
import { useLanguage } from '../i18n/LanguageContext';

interface LanguageSwitcherProps {
  variant?: 'dropdown' | 'grid';
  onSelect?: (code: LanguageCode) => void;
  tone?: 'light' | 'dark';
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'dropdown',
  onSelect,
  tone = 'light',
}) => {
  const { lang, meta, t, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleChoose = (code: LanguageCode) => {
    setLang(code);
    setOpen(false);
    onSelect?.(code);
  };

  if (variant === 'grid') {
    const isDark = tone === 'dark';
    return (
      <div className="space-y-2.5" role="group" aria-label={t.nav.languageLabel}>
        <div
          className={`flex items-center gap-2 text-xs font-semibold ${
            isDark ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{t.nav.languageLabel}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {LANGUAGES.map((item) => {
            const active = item.code === lang;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => handleChoose(item.code)}
                dir={item.dir}
                aria-pressed={active}
                className={`min-h-[40px] flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? isDark
                      ? 'bg-[#00C881] text-[#0B192C] border-[#00C881] font-bold'
                      : 'bg-[#0B192C] text-white border-[#0B192C] font-bold'
                    : isDark
                    ? 'bg-slate-800/70 text-slate-200 border-slate-700 hover:border-slate-500'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <span className="truncate">{item.nativeName}</span>
                <span
                  className={`font-mono text-[10px] shrink-0 ${
                    active
                      ? isDark
                        ? 'text-[#0B192C]/80'
                        : 'text-[#7FFFD0]'
                      : 'text-slate-400'
                  }`}
                >
                  {item.countryCode}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`${t.nav.languageLabel}: ${meta.nativeName}`}
        className="min-h-[40px] inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 bg-white hover:border-slate-300 text-xs font-semibold text-[#0B192C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Globe className="w-3.5 h-3.5 text-[#009963] shrink-0" aria-hidden="true" />
        <span className="font-mono">{meta.shortCode}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t.nav.languageLabel}
          className="absolute end-0 top-full mt-2 w-60 max-h-80 overflow-y-auto rounded-xl bg-white border border-slate-200 shadow-xl py-1.5 z-50"
        >
          {LANGUAGES.map((item) => {
            const active = item.code === lang;
            return (
              <li key={item.code} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => handleChoose(item.code)}
                  dir={item.dir}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs transition-colors cursor-pointer text-start ${
                    active
                      ? 'bg-[#E8FAF3] text-[#0B192C] font-bold'
                      : 'text-slate-700 hover:bg-slate-50 font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-[10px] font-bold text-slate-500 w-6 shrink-0">
                      {item.countryCode}
                    </span>
                    <span className="truncate">{item.nativeName}</span>
                  </span>
                  {active && (
                    <Check className="w-3.5 h-3.5 text-[#009963] shrink-0" aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
