import React from 'react';
import { AppRoute, ElanMark } from './Header';
import { WHATSAPP_URL, WhatsAppIcon } from './WhatsAppButton';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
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
          <p className="font-semibold text-white">
            Un crédit vous engage et doit être remboursé. Vérifiez vos capacités de
            remboursement avant de vous engager.
          </p>
          <p className="text-slate-300">
            Aucun versement, de quelque nature que ce soit, ne peut être exigé d’un
            particulier avant l’obtention d’un ou plusieurs prêts d’argent (art. L.519-6 du
            Code monétaire et financier). Exemples représentatifs : pour 10 000 € sur 36
            mois (TAEG fixe 7,02 %, taux débiteur 6,80 %), 36 mensualités de 307,87 €,
            total dû 11 083,32 €. Pour 1 500 000 € sur 120 mois (TAEG fixe 4,02 %, taux
            nominal 3,95 %), 120 mensualités de 15 151,14 €.
          </p>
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
              Courtier en opérations de banque et services de paiement (hors assurances et
              caisses de retraite). Mise en relation financière de 500 € à 5 000 000 €.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Navigation</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/"
                  onClick={(e) => handleLink(e, '/')}
                  className="hover:text-white transition-colors"
                >
                  Accueil & Simulateur
                </a>
              </li>
              <li>
                <a
                  href="/eligibilite"
                  onClick={(e) => handleLink(e, '/eligibilite')}
                  className="hover:text-white transition-colors"
                >
                  Test d’éligibilité 30 secondes
                </a>
              </li>
              <li>
                <a
                  href="/paliers"
                  onClick={(e) => handleLink(e, '/paliers')}
                  className="hover:text-white transition-colors"
                >
                  Paliers jusqu’à 5 000 000 €
                </a>
              </li>
              <li>
                <a
                  href="/demande"
                  onClick={(e) => handleLink(e, '/demande')}
                  className="hover:text-white transition-colors"
                >
                  Déposer une demande
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Informations</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/cabinet"
                  onClick={(e) => handleLink(e, '/cabinet')}
                  className="hover:text-white transition-colors"
                >
                  Le cabinet & Extrait Kbis
                </a>
              </li>
              <li>
                <a
                  href="/faq"
                  onClick={(e) => handleLink(e, '/faq')}
                  className="hover:text-white transition-colors"
                >
                  Questions fréquentes (FAQ)
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Identité légale</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              CREDITPRET-COURTAGE — SAS à associé unique au capital de 1 000,00 € · 850 981
              929 R.C.S. Arras (EUID : FR6201.850981929). Président : Christian MONIEZ.
            </p>
            <p className="text-xs text-slate-400 mt-3 leading-relaxed">
              Siège social : 221 Résidence les Jardins Nobled, 62490 Vitry-en-Artois,
              France.
            </p>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-[#7FFFD0] hover:text-white transition-colors tabular-nums"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span>WhatsApp : +33 7 57 75 33 57</span>
            </a>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} CREDITPRET-COURTAGE. Tous droits réservés.</p>
          <p>850 981 929 R.C.S. Arras · Immatriculée le 22/05/2019</p>
        </div>
      </div>
    </footer>
  );
};
