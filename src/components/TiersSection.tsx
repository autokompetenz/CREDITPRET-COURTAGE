import React, { useState } from 'react';
import { ArrowUpRight, Lock, Smartphone } from 'lucide-react';
import { FINANCING_TIERS, FinancingTier } from '../data/loanData';

interface TiersSectionProps {
  activeTierId: string;
  onSelectTierAndSimulate: (tier: FinancingTier) => void;
  onSelectTierAndApply: (tier: FinancingTier) => void;
}

export const TiersSection: React.FC<TiersSectionProps> = ({
  activeTierId,
  onSelectTierAndSimulate,
  onSelectTierAndApply,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="paliers" className="py-12 sm:py-16 bg-white min-h-[calc(100vh-12rem)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-semibold text-[#009963] mb-2">
            Paliers de financement · De 500 € à 5 000 000 €
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B192C] tracking-tight text-balance">
            Un accompagnement adapté à chaque échelle de projet
          </h1>
          <p className="text-slate-600 text-base mt-3">
            Sélectionnez un palier pour lancer une simulation personnalisée ou déposer
            directement votre demande de courtage.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Editorial Visual */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 flex-1 min-h-[340px]">
              {!imgFailed ? (
                <img
                  src="/src/assets/images/finfrog_app_experience_1797270729104.jpg"
                  alt="Interface CREDITPRET-COURTAGE permettant de gérer un financement de 500 € à 5 000 000 €"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#E8FAF3] to-slate-100 text-[#0B192C]">
                  <Smartphone className="w-12 h-12 text-[#009963] mb-3" />
                  <p className="font-bold text-lg">Pilotage intégral en ligne</p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-[#0B192C]/90 via-[#0B192C]/45 to-transparent text-white">
                <div className="flex items-center gap-2 text-xs font-medium text-[#7FFFD0] mb-1">
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Open Banking DSP2 & Établissements partenaires</span>
                </div>
                <p className="text-sm sm:text-base font-semibold leading-snug">
                  De l’imprévu du quotidien à l’acquisition d’actifs jusqu’à 5 M€, chaque
                  dossier bénéficie d’une étude transparente.
                </p>
              </div>
            </div>
          </div>

          {/* 4 Tiers List */}
          <div className="lg:col-span-7 divide-y divide-slate-200 border-y border-slate-200">
            {FINANCING_TIERS.map((tier, index) => {
              const isSelected = activeTierId === tier.id;
              return (
                <div
                  key={tier.id}
                  className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex gap-5">
                    <span className="font-mono text-xl font-bold text-[#009963] tabular-nums shrink-0 pt-0.5">
                      0{index + 1}.
                    </span>
                    <div>
                      <div className="flex flex-wrap items-baseline gap-2.5">
                        <h2 className="text-lg font-bold text-[#0B192C]">
                          {tier.label}
                        </h2>
                        <span className="text-xs font-semibold text-slate-500 tabular-nums">
                          {tier.subtitle}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mt-1">
                        {tier.documentationNote} ·{' '}
                        <span className="text-[#0B192C] font-medium">
                          {tier.responseDelay}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSelectTierAndSimulate(tier)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isSelected
                          ? 'bg-[#0B192C] text-white'
                          : 'bg-slate-100 text-[#0B192C] hover:bg-[#E8FAF3]'
                      }`}
                    >
                      <span>Simuler</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectTierAndApply(tier)}
                      className="inline-flex items-center px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#00C881] hover:bg-[#00B67A] text-[#0B192C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Demander
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
