import React, { useState } from 'react';
import { ArrowUpRight, Check, Lock, Smartphone } from 'lucide-react';
import { FINANCING_TIERS, FinancingTier, formatShortDuration } from '../data/loanData';
import { LoanCatalogSection } from './LoanCatalogSection';
import {
  ScrollParallaxFrame,
  ScrollReveal,
} from './MotionPrimitives';

interface TiersSectionProps {
  activeTierId: string;
  onSelectTierAndSimulate: (tier: FinancingTier) => void;
  onSelectTierAndApply: (tier: FinancingTier) => void;
  onSimulatePreset: (amount: number, durationMonths: number) => void;
  onApplyPreset: (amount: number, durationMonths: number) => void;
}

export const TiersSection: React.FC<TiersSectionProps> = ({
  activeTierId,
  onSelectTierAndSimulate,
  onSelectTierAndApply,
  onSimulatePreset,
  onApplyPreset,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="paliers" className="py-12 sm:py-16 bg-white min-h-[calc(100vh-12rem)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header + Overview */}
        <div>
          <ScrollReveal yOffset={18}>
            <div className="max-w-2xl mb-12">
              <p className="text-sm font-semibold text-[#009963] mb-2">
                Paliers de financement · De 500 € à 5 000 000 €
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B192C] tracking-tight text-balance">
                Un accompagnement structuré à chaque échelle de projet
              </h1>
              <p className="text-slate-600 text-base mt-3 leading-relaxed">
                Chaque palier correspond à des conditions de taux, de durée, de garanties
                et de pièces justificatives spécifiques. Choisissez l’enveloppe adaptée à
                votre besoin pour lancer une simulation ou déposer votre dossier.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Editorial Visual with Scroll Parallax */}
            <div className="lg:col-span-4 flex flex-col">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 flex-1 min-h-[220px] lg:min-h-[300px]">
                <ScrollParallaxFrame range={22} className="w-full h-full min-h-[220px] lg:min-h-[300px]">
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
                </ScrollParallaxFrame>
                <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-[#0B192C]/90 via-[#0B192C]/45 to-transparent text-white">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#7FFFD0] mb-1">
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Open Banking DSP2 & Établissements partenaires</span>
                  </div>
                  <p className="text-sm font-semibold leading-snug">
                    Mise en relation directe avec les banques et organismes financiers
                    adaptés à votre montant.
                  </p>
                </div>
              </div>
            </div>

            {/* 4 Detailed Tiers */}
            <div className="lg:col-span-8 divide-y divide-slate-200 border-y border-slate-200">
              {FINANCING_TIERS.map((tier, index) => {
                const isSelected = activeTierId === tier.id;
                return (
                  <ScrollReveal key={tier.id} delay={index * 0.06} yOffset={24}>
                    <div className="py-7 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex gap-4">
                        <span className="font-mono text-xl font-bold text-[#009963] tabular-nums shrink-0 pt-0.5">
                          0{index + 1}.
                        </span>
                        <div>
                          <div className="flex flex-wrap items-baseline gap-2.5">
                            <h2 className="text-xl font-bold text-[#0B192C]">
                              {tier.label}
                            </h2>
                            <span className="text-sm font-semibold text-[#008C5A] tabular-nums">
                              {tier.subtitle}
                            </span>
                          </div>
                          <p className="text-sm text-slate-600 mt-1">
                            {tier.eligibleProfiles}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0 w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={() => onSelectTierAndSimulate(tier)}
                          className={`min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
                          className="min-h-[42px] inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs font-semibold bg-[#00C881] hover:bg-[#00B67A] text-[#0B192C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Demander
                        </button>
                      </div>
                    </div>

                    {/* Detailed Use Cases + Required Documents */}
                    <div className="pl-0 sm:pl-10 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                      <div className="bg-[#F7F9FB] rounded-xl border border-slate-200/80 p-4">
                        <h3 className="font-bold text-[#0B192C] text-xs mb-2">
                          Exemples de projets financés
                        </h3>
                        <ul className="space-y-1.5 text-slate-600">
                          {tier.useCases.map((useCase) => (
                            <li key={useCase} className="flex items-start gap-2">
                              <Check
                                className="w-3.5 h-3.5 text-[#009963] shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                              <span>{useCase}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-[#F7F9FB] rounded-xl border border-slate-200/80 p-4">
                        <h3 className="font-bold text-[#0B192C] text-xs mb-2">
                          Pièces & Garanties ({tier.responseDelay})
                        </h3>
                        <ul className="space-y-1.5 text-slate-600">
                          {tier.requiredDocs.map((doc) => (
                            <li key={doc} className="flex items-start gap-2">
                              <span className="text-slate-400">·</span>
                              <span>{doc}</span>
                            </li>
                          ))}
                        </ul>
                        <p className="text-xs font-medium text-[#0B192C] mt-2.5 pt-2 border-t border-slate-200/70">
                          Garantie : {tier.guaranteeType}
                        </p>
                      </div>
                    </div>
                  </div>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </div>

        {/* Comparison Table across all 4 tiers */}
        <ScrollReveal>
          <div className="pt-4">
            <h2 className="text-2xl font-extrabold text-[#0B192C] mb-6">
              Tableau comparatif des 4 paliers
            </h2>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-3">
              {FINANCING_TIERS.map((tier) => (
                <div
                  key={tier.id}
                  className="bg-[#F7F9FB] rounded-2xl border border-slate-200 p-4 space-y-2.5 text-xs"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-bold text-sm text-[#0B192C]">{tier.label}</span>
                    <span className="font-semibold text-[#008C5A] tabular-nums">
                      {tier.subtitle}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/70">
                    <div>
                      <span className="block text-slate-500">Durées</span>
                      <span className="font-semibold text-[#0B192C] tabular-nums">
                        {formatShortDuration(tier.durationsMonths[0])} à{' '}
                        {formatShortDuration(
                          tier.durationsMonths[tier.durationsMonths.length - 1]
                        )}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-500">Taux indicatif</span>
                      <span className="font-mono font-semibold text-[#0B192C] tabular-nums">
                        {(tier.nominalRate * 100).toFixed(2).replace('.', ',')} %
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-500">Délai d’étude</span>
                      <span className="font-medium text-slate-700">{tier.responseDelay}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500">Garantie type</span>
                      <span className="font-medium text-slate-700">{tier.guaranteeType}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F7F9FB] border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-4">Palier</th>
                  <th className="py-3.5 px-4">Montants</th>
                  <th className="py-3.5 px-4">Durées possibles</th>
                  <th className="py-3.5 px-4">Taux indicatif</th>
                  <th className="py-3.5 px-4">Délai d’étude</th>
                  <th className="py-3.5 px-4">Garantie type</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {FINANCING_TIERS.map((tier) => (
                  <tr key={tier.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-bold text-[#0B192C] whitespace-nowrap">
                      {tier.label}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#008C5A] tabular-nums whitespace-nowrap">
                      {tier.subtitle}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 tabular-nums whitespace-nowrap">
                      {formatShortDuration(tier.durationsMonths[0])} à{' '}
                      {formatShortDuration(
                        tier.durationsMonths[tier.durationsMonths.length - 1]
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs sm:text-sm text-[#0B192C] tabular-nums whitespace-nowrap">
                      {(tier.nominalRate * 100).toFixed(2).replace('.', ',')} %
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {tier.responseDelay}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{tier.guaranteeType}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        </ScrollReveal>

        {/* Full Catalog of Loan Types, Benchmark Matrix & Profiles */}
        <div className="pt-8 border-t border-slate-200">
          <LoanCatalogSection
            onSimulatePreset={onSimulatePreset}
            onApplyPreset={onApplyPreset}
            showRepaymentStructures={true}
          />
        </div>
      </div>
    </section>
  );
};
