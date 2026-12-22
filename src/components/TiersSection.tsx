import React, { useState } from 'react';
import { ArrowUpRight, Check, Lock, Smartphone } from 'lucide-react';
import { FINANCING_TIERS, FinancingTier } from '../data/loanData';
import { LoanCatalogSection } from './LoanCatalogSection';
import {
  ScrollParallaxFrame,
  ScrollReveal,
} from './MotionPrimitives';
import { useLanguage } from '../i18n/LanguageContext';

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
  const { t, formatNumber } = useLanguage();
  const [imgFailed, setImgFailed] = useState(false);

  const fmtShort = (months: number) =>
    months >= 24 && months % 12 === 0
      ? `${months / 12} ${t.simulator.yearsShort}`
      : `${months} ${t.simulator.monthsShort}`;

  return (
    <section id="paliers" className="py-12 sm:py-16 bg-white min-h-[calc(100vh-12rem)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header + Overview */}
        <div>
          <ScrollReveal yOffset={18}>
            <div className="max-w-2xl mb-12">
              <p className="text-sm font-semibold text-[#009963] mb-2">
                {t.tiersPage.kicker}
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B192C] tracking-tight text-balance">
                {t.tiersPage.title}
              </h1>
              <p className="text-slate-600 text-base mt-3 leading-relaxed">
                {t.tiersPage.subtitle}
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
                      alt={t.hero.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#E8FAF3] to-slate-100 text-[#0B192C]">
                      <Smartphone className="w-12 h-12 text-[#009963] mb-3" />
                      <p className="font-bold text-lg text-center">{t.hero.imageFallback}</p>
                    </div>
                  )}
                </ScrollParallaxFrame>
                <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-[#0B192C]/90 via-[#0B192C]/45 to-transparent text-white">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#7FFFD0] mb-1">
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.tiersPage.overlayTag}</span>
                  </div>
                  <p className="text-sm font-semibold leading-snug">
                    {t.tiersPage.overlayText}
                  </p>
                </div>
              </div>
            </div>

            {/* 4 Detailed Tiers */}
            <div className="lg:col-span-8 divide-y divide-slate-200 border-y border-slate-200">
              {FINANCING_TIERS.map((tier, index) => {
                const isSelected = activeTierId === tier.id;
                const tierLabel = t.simulator.tierNames[tier.id] ?? tier.label;
                const tierDelay = t.simulator.tierDelays[tier.id] ?? tier.responseDelay;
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
                              {tierLabel}
                            </h2>
                            <span className="text-sm font-semibold text-[#008C5A] tabular-nums" dir="ltr">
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
                          <span>{t.catalog.simulate}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectTierAndApply(tier)}
                          className="min-h-[42px] inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs font-semibold bg-[#00C881] hover:bg-[#00B67A] text-[#0B192C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {t.catalog.apply}
                        </button>
                      </div>
                    </div>

                    {/* Detailed Use Cases + Required Documents */}
                    <div className="ps-0 sm:ps-10 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                      <div className="bg-[#F7F9FB] rounded-xl border border-slate-200/80 p-4">
                        <h3 className="font-bold text-[#0B192C] text-xs mb-2">
                          {t.tiersPage.examplesTitle}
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
                          {t.tiersPage.docsTitle} ({tierDelay})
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
                          {t.tiersPage.guaranteeLabel} : {tier.guaranteeType}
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
              {t.tiersPage.compareTitle}
            </h2>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-3">
              {FINANCING_TIERS.map((tier) => {
                const tierLabel = t.simulator.tierNames[tier.id] ?? tier.label;
                const tierDelay = t.simulator.tierDelays[tier.id] ?? tier.responseDelay;
                return (
                  <div
                    key={tier.id}
                    className="bg-[#F7F9FB] rounded-2xl border border-slate-200 p-4 space-y-2.5 text-xs"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-bold text-sm text-[#0B192C]">{tierLabel}</span>
                      <span className="font-semibold text-[#008C5A] tabular-nums" dir="ltr">
                        {tier.subtitle}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/70">
                      <div>
                        <span className="block text-slate-500">{t.tiersPage.colDurations}</span>
                        <span className="font-semibold text-[#0B192C] tabular-nums">
                          {fmtShort(tier.durationsMonths[0])} {t.tiersPage.toLabel}{' '}
                          {fmtShort(tier.durationsMonths[tier.durationsMonths.length - 1])}
                        </span>
                      </div>
                      <div>
                        <span className="block text-slate-500">{t.tiersPage.colRate}</span>
                        <span className="font-mono font-semibold text-[#0B192C] tabular-nums">
                          {formatNumber(tier.nominalRate * 100, 2)} %
                        </span>
                      </div>
                      <div>
                        <span className="block text-slate-500">{t.tiersPage.colDelay}</span>
                        <span className="font-medium text-slate-700">{tierDelay}</span>
                      </div>
                      <div>
                        <span className="block text-slate-500">{t.tiersPage.colGuarantee}</span>
                        <span className="font-medium text-slate-700">{tier.guaranteeType}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-start border-collapse text-sm">
              <thead>
                <tr className="bg-[#F7F9FB] border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-4 text-start">{t.tiersPage.colTier}</th>
                  <th className="py-3.5 px-4 text-start">{t.tiersPage.colAmounts}</th>
                  <th className="py-3.5 px-4 text-start">{t.tiersPage.colDurations}</th>
                  <th className="py-3.5 px-4 text-start">{t.tiersPage.colRate}</th>
                  <th className="py-3.5 px-4 text-start">{t.tiersPage.colDelay}</th>
                  <th className="py-3.5 px-4 text-start">{t.tiersPage.colGuarantee}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {FINANCING_TIERS.map((tier) => {
                  const tierLabel = t.simulator.tierNames[tier.id] ?? tier.label;
                  const tierDelay = t.simulator.tierDelays[tier.id] ?? tier.responseDelay;
                  return (
                    <tr key={tier.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 font-bold text-[#0B192C] whitespace-nowrap">
                        {tierLabel}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#008C5A] tabular-nums whitespace-nowrap" dir="ltr">
                        {tier.subtitle}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 tabular-nums whitespace-nowrap">
                        {fmtShort(tier.durationsMonths[0])} {t.tiersPage.toLabel}{' '}
                        {fmtShort(tier.durationsMonths[tier.durationsMonths.length - 1])}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs sm:text-sm text-[#0B192C] tabular-nums whitespace-nowrap">
                        {formatNumber(tier.nominalRate * 100, 2)} %
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        {tierDelay}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{tier.guaranteeType}</td>
                    </tr>
                  );
                })}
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
