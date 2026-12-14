import React from 'react';
import { ExternalLink, ShieldCheck } from 'lucide-react';

export const CompanyCredentialsSection: React.FC = () => {
  return (
    <section
      id="cabinet"
      className="py-12 sm:py-16 bg-white min-h-[calc(100vh-12rem)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Narrative */}
          <div className="lg:col-span-5 space-y-4">
            <p className="text-sm font-semibold text-[#009963]">
              Cabinet de courtage immatriculé
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B192C] tracking-tight text-balance">
              CREDITPRET-COURTAGE
            </h1>
            <p className="text-slate-600 text-base leading-relaxed">
              Société par actions simplifiée à associé unique immatriculée au RCS d’Arras
              depuis le 22 mai 2019 et dirigée par son président Christian Moniez. Basée à
              Vitry-en-Artois (Pas-de-Calais), la société exerce l’activité de courtier en
              opérations de banque et services de paiement.
            </p>
            <p className="text-slate-600 text-sm leading-relaxed">
              Elle met en relation ses clients — particuliers, investisseurs et dirigeants
              — avec des établissements financiers partenaires pour des opérations de crédit
              et services connexes (hors assurances et caisses de retraite).
            </p>

            <div className="pt-2 flex items-center gap-2 text-xs font-medium text-slate-600">
              <ShieldCheck className="w-4 h-4 text-[#009963] shrink-0" aria-hidden="true" />
              <span>
                Aucun versement exigé avant l’obtention effective des fonds (art. L.519-6
                CMF).
              </span>
            </div>
          </div>

          {/* Right Official Kbis Ledger */}
          <div className="lg:col-span-7 bg-[#F7F9FB] rounded-2xl border border-slate-200 p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-200">
              <h3 className="text-base font-bold text-[#0B192C]">
                Informations légales & Extrait Kbis
              </h3>
              <span className="text-xs text-slate-500">
                Greffe du Tribunal de Commerce d’Arras · À jour au 11/12/2026
              </span>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 pt-5 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Dénomination sociale</dt>
                <dd className="font-semibold text-[#0B192C] mt-0.5">
                  CREDITPRET-COURTAGE
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Forme juridique & Capital</dt>
                <dd className="font-semibold text-[#0B192C] mt-0.5 tabular-nums">
                  SAS à associé unique · Capital 1 000,00 €
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Numéro RCS & Gestion</dt>
                <dd className="font-mono text-xs sm:text-sm font-semibold text-[#0B192C] mt-0.5 tabular-nums">
                  850 981 929 R.C.S. Arras · 2019B00693
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Identifiant européen (EUID)</dt>
                <dd className="font-mono text-xs sm:text-sm font-semibold text-[#0B192C] mt-0.5">
                  FR6201.850981929
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Siège social</dt>
                <dd className="font-semibold text-[#0B192C] mt-0.5">
                  221 Résidence les Jardins Nobled, 62490 Vitry-en-Artois
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Présidence</dt>
                <dd className="font-semibold text-[#0B192C] mt-0.5">
                  Christian MONIEZ
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Immatriculation & Durée</dt>
                <dd className="font-semibold text-[#0B192C] mt-0.5 tabular-nums">
                  22/05/2019 (activité 20/05/2019) · Jusqu’au 21/05/2118
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Clôture de l’exercice social</dt>
                <dd className="font-semibold text-[#0B192C] mt-0.5">31 décembre</dd>
              </div>
            </dl>

            <div className="mt-6 pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="text-slate-600">
                Code de vérification Infogreffe :{' '}
                <span className="font-mono font-bold text-[#0B192C]">gNlJeavQ2O</span>
              </div>
              <a
                href="https://controle.infogreffe.fr/controle"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-[#008C5A] hover:text-[#0B192C] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Vérifier sur Infogreffe</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
