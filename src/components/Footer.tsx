import React from 'react';
import { AppRoute, ElanMark } from './Header';
import { WhatsAppIcon, getWhatsAppUrl } from './WhatsAppButton';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useLanguage } from '../i18n/LanguageContext';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { t } = useLanguage();

  const handleLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    route: AppRoute
  ) => {
    e.preventDefault();
    onNavigate(route);
  };

  return (
    <footer className="bg-[#0B192C] text-slate-300 pt-14 pb-24 sm:pb-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-white/15 bg-white/[0.04] p-5 mb-12 text-xs sm:text-sm leading-relaxed text-slate-200 space-y-2">
          <p className="font-semibold text-white">{t.footer.warningTitle}</p>
          <p className="text-slate-300">{t.footer.warningBody}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          <div>
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className="inline-flex items-center gap-2.5 text-base font-extrabold tracking-tight text-white mb-4"
            >
              <ElanMark className="w-8 h-8" />
              <span>CREDITPRET-COURTAGE</span>
            </a>
            <p className="text-sm text-slate-400 leading-relaxed">
              {t.footer.brandDesc}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">{t.footer.navTitle}</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/"
                  onClick={(e) => handleLink(e, '/')}
                  className="hover:text-white transition-colors"
                >
                  {t.footer.navHome}
                </a>
              </li>
              <li>
                <a
                  href="/eligibilite"
                  onClick={(e) => handleLink(e, '/eligibilite')}
                  className="hover:text-white transition-colors"
                >
                  {t.footer.navEligibility}
                </a>
              </li>
              <li>
                <a
                  href="/paliers"
                  onClick={(e) => handleLink(e, '/paliers')}
                  className="hover:text-white transition-colors"
                >
                  {t.footer.navTiers}
                </a>
              </li>
              <li>
                <a
                  href="/demande"
                  onClick={(e) => handleLink(e, '/demande')}
                  className="hover:text-white transition-colors"
                >
                  {t.footer.navApply}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">{t.footer.infoTitle}</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/cabinet"
                  onClick={(e) => handleLink(e, '/cabinet')}
                  className="hover:text-white transition-colors"
                >
                  {t.footer.navCabinet}
                </a>
              </li>
              <li>
                <a
                  href="/faq"
                  onClick={(e) => handleLink(e, '/faq')}
                  className="hover:text-white transition-colors"
                >
                  {t.footer.navFaq}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">{t.footer.legalTitle}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              CREDITPRET-COURTAGE — SAS · 1 000,00 € · 850 981 929 R.C.S. Arras (EUID :
              FR6201.850981929). Christian MONIEZ.
            </p>
            <p className="text-xs text-slate-400 mt-3 leading-relaxed">
              {t.footer.hqLabel}
            </p>
            <a
              href={getWhatsAppUrl(t.whatsapp.message)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-[#7FFFD0] hover:text-white transition-colors tabular-nums"
              dir="ltr"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span>WhatsApp : +33 7 57 75 33 57</span>
            </a>
          </div>
        </div>

        <div className="py-8 border-b border-white/10">
          <LanguageSwitcher variant="grid" tone="dark" />
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} CREDITPRET-COURTAGE. {t.footer.rights}
          </p>
          <p>{t.footer.rcsFooter}</p>
        </div>
      </div>
    </footer>
  );
};
