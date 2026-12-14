import React from 'react';
import { Building2, ExternalLink, FileText, Lock, ShieldCheck } from 'lucide-react';

export const CompanyCredentialsSection: React.FC = () => {
  return (
    <section
      id="cabinet"
      className="py-12 sm:py-16 bg-white min-h-[calc(100vh-12rem)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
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
              CREDITPRET-COURTAGE est une société par actions simplifiée (SAS) à associé
              unique, immatriculée au Registre du Commerce et des Sociétés d’Arras depuis
              le 22 mai 2019 (début d’activité le 20 mai 2019) et constituée pour une
              durée de 99 ans jusqu’au 21 mai 2118.
            </p>
            <p className="text-slate-600 text-sm leading-relaxed">
              Dirigée par son président Christian MONIEZ et implantée à Vitry-en-Artois
              (Pas-de-Calais), la société exerce en exploitation directe l’activité de
              courtier en opérations de banque et services de paiement ainsi que les
              activités connexes de services financiers, hors assurances et caisses de
              retraite.
            </p>

            <div className="pt-2 flex items-start gap-2.5 text-xs font-medium text-slate-600">
              <ShieldCheck className="w-4 h-4 text-[#009963] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Aucun versement, de quelque nature que ce soit, ne peut être exigé d’un
                particulier avant l’obtention d’un ou plusieurs prêts d’argent (art.
                L.519-6 du Code monétaire et financier).
              </span>
            </div>
          </div>

          {/* Right Official Kbis Ledger */}
          <div className="lg:col-span-7 bg-[#F7F9FB] rounded-2xl border border-slate-200 p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-200">
              <h2 className="text-base font-bold text-[#0B192C]">
                Informations légales & Extrait Kbis
              </h2>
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
                <dt className="text-xs text-slate-500">Siège & Établissement principal</dt>
                <dd className="font-semibold text-[#0B192C] mt-0.5">
                  221 Résidence les Jardins Nobled, 62490 Vitry-en-Artois (France)
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Président</dt>
                <dd className="font-semibold text-[#0B192C] mt-0.5">
                  Christian MONIEZ
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Dates clés & Durée</dt>
                <dd className="font-semibold text-[#0B192C] mt-0.5 tabular-nums">
                  Immatriculée le 22/05/2019 · Début 20/05/2019 · Jusqu’au 21/05/2118
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Exploitation & Clôture</dt>
                <dd className="font-semibold text-[#0B192C] mt-0.5">
                  Création (exploitation directe) · Clôture 31 décembre
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-slate-500">Activité principale déclarée</dt>
                <dd className="font-semibold text-[#0B192C] mt-0.5">
                  Courtier en opérations de banque et services de paiement, activités
                  connexes de services financiers (hors assurances et caisses de retraite)
                </dd>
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
                <span>Contrôler sur Infogreffe</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Mission, Scope & Ethics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-200">
          <div className="rounded-2xl border border-slate-200 p-6 space-y-2.5">
            <Building2 className="w-5 h-5 text-[#009963]" aria-hidden="true" />
            <h3 className="text-base font-bold text-[#0B192C]">
              Rôle d’intermédiaire indépendant
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              CREDITPRET-COURTAGE analyse votre besoin, structure votre dossier financier
              et le présente à plusieurs établissements bancaires ou organismes spécialisés
              afin de comparer objectivement taux, frais et souplesse de remboursement.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 p-6 space-y-2.5">
            <FileText className="w-5 h-5 text-[#009963]" aria-hidden="true" />
            <h3 className="text-base font-bold text-[#0B192C]">
              Périmètre strict & transparence
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Notre activité couvre exclusivement les opérations de banque, services de
              paiement et crédits de 500 € à 5 000 000 € (particuliers, immobilier et
              entreprises), à l’exclusion de toute activité d’assurance ou caisse de
              retraite.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 p-6 space-y-2.5">
            <Lock className="w-5 h-5 text-[#009963]" aria-hidden="true" />
            <h3 className="text-base font-bold text-[#0B192C]">
              Confidentialité & Conformité RGPD
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Vos données personnelles et comptables sont traitées uniquement pour l’étude
              de votre demande de financement et ne sont transmises qu’aux partenaires
              financiers sélectionnés pour votre projet.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
