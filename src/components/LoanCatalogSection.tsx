import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { motion } from 'motion/react';
import {
  BENCHMARK_SCENARIOS,
  BORROWER_PROFILES_CHECKLIST,
  LOAN_PRODUCTS,
  LoanCategory,
  REPAYMENT_STRUCTURES,
  calculateLoanOffer,
} from '../data/loanData';
import { ScrollReveal, StaggerGrid, StaggerItem } from './MotionPrimitives';
import { useLanguage } from '../i18n/LanguageContext';

interface LoanCatalogSectionProps {
  onSimulatePreset: (amount: number, durationMonths: number) => void;
  onApplyPreset: (amount: number, durationMonths: number) => void;
  showRepaymentStructures?: boolean;
}

type CategoryFilter = 'all' | LoanCategory;

export const LoanCatalogSection: React.FC<LoanCatalogSectionProps> = ({
  onSimulatePreset,
  onApplyPreset,
  showRepaymentStructures = false,
}) => {
  const { t, formatCurrency, formatNumber } = useLanguage();
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>('all');

  const fmtShort = (months: number) =>
    months >= 24 && months % 12 === 0
      ? `${months / 12} ${t.simulator.yearsShort}`
      : `${months} ${t.simulator.monthsShort}`;

  const filterTabs: { id: CategoryFilter; label: string; count: number }[] = [
    { id: 'all', label: t.catalog.tabAll, count: LOAN_PRODUCTS.length },
    {
      id: 'particulier',
      label: t.catalog.tabParticulier,
      count: LOAN_PRODUCTS.filter((p) => p.category === 'particulier').length,
    },
    {
      id: 'immobilier',
      label: t.catalog.tabImmobilier,
      count: LOAN_PRODUCTS.filter((p) => p.category === 'immobilier').length,
    },
    {
      id: 'entreprise',
      label: t.catalog.tabEntreprise,
      count: LOAN_PRODUCTS.filter((p) => p.category === 'entreprise').length,
    },
  ];

  const visibleProducts =
    activeFilter === 'all'
      ? LOAN_PRODUCTS
      : LOAN_PRODUCTS.filter((item) => item.category === activeFilter);

  return (
    <div className="space-y-16">
      {/* 1. Complete Catalog of Loan Types */}
      <section aria-labelledby="types-de-prets-heading" className="space-y-8">
        <ScrollReveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#009963] mb-1.5">
                {t.catalog.kicker}
              </p>
              <h2
                id="types-de-prets-heading"
                className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] tracking-tight text-balance"
              >
                {t.catalog.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2.5 leading-relaxed">
                {t.catalog.subtitle}
              </p>
            </div>

            {/* Interactive Filter Tabs */}
            <div
              role="tablist"
              aria-label={t.catalog.filterAriaLabel}
              className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl w-full lg:w-auto"
            >
              {filterTabs.map((tab) => {
                const active = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => setActiveFilter(tab.id)}
                    className={`min-h-[42px] px-3 py-2 text-xs font-semibold rounded-lg transition-colors text-center whitespace-nowrap shrink-0 truncate cursor-pointer ${
                      active
                        ? 'bg-white text-[#0B192C] shadow-sm'
                        : 'text-slate-600 hover:text-[#0B192C]'
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {visibleProducts.map((product, idx) => (
            <motion.article
              key={product.id}
              initial={{ opacity: 0, y: 28, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{
                duration: 0.5,
                delay: (idx % 2) * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={{ y: -3, transition: { duration: 0.18 } }}
              className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-lg hover:shadow-[#0B192C]/[0.05] p-6 sm:p-7 flex flex-col justify-between gap-6 transition-shadow duration-200"
            >
              <div className="space-y-4">
                {/* Quiet unboxed metadata line */}
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500">
                  <span className="text-[#008C5A] font-semibold">
                    {product.categoryLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums font-semibold text-[#0B192C]">
                    {product.amountRange}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{product.durationRange}</span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-[#0B192C] leading-snug">
                    {t.catalog.productNames[product.id] ?? product.name}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {product.summary}
                  </p>
                </div>

                {/* Key Numeric Specs */}
                <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 py-4 border-y border-slate-200 text-xs">
                  <div>
                    <dt className="text-slate-500">{t.catalog.specRate}</dt>
                    <dd className="font-bold text-[#0B192C] mt-0.5 tabular-nums">
                      {product.rateRange}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">{t.catalog.specDelay}</dt>
                    <dd className="font-semibold text-[#0B192C] mt-0.5">
                      {product.delay}
                    </dd>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <dt className="text-slate-500">{t.catalog.specAmort}</dt>
                    <dd className="font-semibold text-[#0B192C] mt-0.5">
                      {product.amortizationMode}
                    </dd>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <dt className="text-slate-500">{t.catalog.specGuarantee}</dt>
                    <dd className="font-medium text-slate-700 mt-0.5">
                      {product.guarantee}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-slate-500">{t.catalog.specFramework}</dt>
                    <dd className="font-medium text-slate-700 mt-0.5">
                      {product.legalFramework} — {product.targetAudience}
                    </dd>
                  </div>
                </dl>

                {/* Points clés & Documents */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs sm:text-sm">
                  <div>
                    <h4 className="font-bold text-[#0B192C] text-xs mb-2">
                      {t.catalog.keyPointsTitle}
                    </h4>
                    <ul className="space-y-1.5 text-slate-600">
                      {product.keyPoints.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <Check
                            className="w-3.5 h-3.5 text-[#009963] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-bold text-[#0B192C] text-xs mb-2">
                      {t.catalog.docsTitle}
                    </h4>
                    <ul className="space-y-1.5 text-slate-600">
                      {product.requiredDocuments.map((doc) => (
                        <li key={doc} className="flex items-start gap-2">
                          <span className="text-slate-400" aria-hidden="true">
                            ·
                          </span>
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-500 tabular-nums">
                  {t.catalog.examplePrefix} : {formatCurrency(product.sampleAmount, 0)}{' '}
                  {t.catalog.onLabel} {fmtShort(product.sampleDuration)}
                </span>
                <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() =>
                      onSimulatePreset(product.sampleAmount, product.sampleDuration)
                    }
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-[#E8FAF3] text-[#0B192C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{t.catalog.simulate}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onApplyPreset(product.sampleAmount, product.sampleDuration)
                    }
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#00C881] hover:bg-[#00B67A] text-[#0B192C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{t.catalog.apply}</span>
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* 2. Benchmark Rate & Monthly Installment Matrix */}
      <ScrollReveal>
        <section aria-labelledby="bareme-mensualites-heading" className="space-y-5">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#009963] mb-1">
              {t.catalog.benchmarkKicker}
            </p>
            <h2
              id="bareme-mensualites-heading"
              className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] tracking-tight"
            >
              {t.catalog.benchmarkTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              {t.catalog.benchmarkSubtitle}
            </p>
          </div>

          {/* Mobile Cards (Zero horizontal scroll) */}
          <div className="md:hidden space-y-3">
            {BENCHMARK_SCENARIOS.map((scenario, idx) => {
              const sim = calculateLoanOffer(
                scenario.amount,
                scenario.durationMonths,
                5
              );
              const label = t.catalog.benchmarkLabels[idx] ?? scenario.label;
              return (
                <div
                  key={scenario.amount}
                  className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-slate-500">{label}</p>
                      <p className="text-lg font-extrabold text-[#0B192C] tabular-nums">
                        {formatCurrency(sim.amount, 0)}
                      </p>
                    </div>
                    <div className="text-end">
                      <p className="text-xs text-slate-500">{t.catalog.colMonthly}</p>
                      <p className="text-base font-extrabold text-[#008C5A] tabular-nums">
                        {formatCurrency(sim.monthlyPayment, 2)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100 text-xs text-slate-600 tabular-nums">
                    <span>
                      {fmtShort(sim.durationMonths)} · {t.catalog.colTaeg}{' '}
                      {formatNumber(sim.taeg, 2)} % · {t.simulator.interestLabel}{' '}
                      {formatCurrency(sim.totalInterest, 0)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onSimulatePreset(scenario.amount, scenario.durationMonths)
                      }
                      className="min-h-[38px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-[#00C881] text-[#0B192C] transition-colors cursor-pointer"
                    >
                      <span>{t.catalog.simulate}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Full Table */}
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-start border-collapse text-sm">
            <thead>
              <tr className="bg-[#F7F9FB] border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-4 text-start">{t.catalog.colOperation}</th>
                <th className="py-3.5 px-4 text-start">{t.catalog.colCapital}</th>
                <th className="py-3.5 px-4 text-start">{t.catalog.colDuration}</th>
                <th className="py-3.5 px-4 text-start">{t.catalog.colTaeg}</th>
                <th className="py-3.5 px-4 text-start">{t.catalog.colMonthly}</th>
                <th className="py-3.5 px-4 text-start">{t.catalog.colInterest}</th>
                <th className="py-3.5 px-4 text-start">{t.catalog.colTotal}</th>
                <th className="py-3.5 px-4 text-end">{t.catalog.colAction}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {BENCHMARK_SCENARIOS.map((scenario, idx) => {
                const sim = calculateLoanOffer(
                  scenario.amount,
                  scenario.durationMonths,
                  5
                );
                const label = t.catalog.benchmarkLabels[idx] ?? scenario.label;
                return (
                  <tr
                    key={scenario.amount}
                    className="hover:bg-[#F7F9FB]/80 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-semibold text-[#0B192C] whitespace-nowrap">
                      {label}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#0B192C] tabular-nums whitespace-nowrap">
                      {formatCurrency(sim.amount, 0)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 tabular-nums whitespace-nowrap">
                      {fmtShort(sim.durationMonths)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs sm:text-sm text-slate-700 tabular-nums whitespace-nowrap">
                      {formatNumber(sim.taeg, 2)} %
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#008C5A] tabular-nums whitespace-nowrap">
                      {formatCurrency(sim.monthlyPayment, 2)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 tabular-nums whitespace-nowrap">
                      {formatCurrency(sim.totalInterest, 0)}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#0B192C] tabular-nums whitespace-nowrap">
                      {formatCurrency(sim.totalDue, 0)}
                    </td>
                    <td className="py-3.5 px-4 text-end whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          onSimulatePreset(scenario.amount, scenario.durationMonths)
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-[#00C881] text-[#0B192C] transition-colors cursor-pointer"
                      >
                        <span>{t.catalog.simulate}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </section>
      </ScrollReveal>

      {/* 3. Optional Repayment Structures Breakdown */}
      {showRepaymentStructures && (
        <section aria-labelledby="structures-remboursement-heading" className="space-y-6">
          <ScrollReveal>
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#009963] mb-1">
                {t.catalog.repaymentKicker}
              </p>
              <h2
                id="structures-remboursement-heading"
                className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] tracking-tight"
              >
                {t.catalog.repaymentTitle}
              </h2>
            </div>
          </ScrollReveal>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {REPAYMENT_STRUCTURES.map((item) => (
              <StaggerItem key={item.step} className="h-full">
                <div className="h-full bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-lg font-bold text-[#009963] tabular-nums">
                      {item.step}
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-[#0B192C]">
                        {item.title}
                      </h3>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">
                        {item.audience}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.mechanism}
                  </p>
                  <p className="text-xs font-medium text-[#0B192C] pt-2 border-t border-slate-100">
                    {t.catalog.advantageLabel} : {item.benefit}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>
      )}

      {/* 4. Borrower Profiles & Preparation Checklists */}
      <section aria-labelledby="profils-emprunteurs-heading" className="space-y-6">
        <ScrollReveal>
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#009963] mb-1">
              {t.catalog.profilesKicker}
            </p>
            <h2
              id="profils-emprunteurs-heading"
              className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] tracking-tight"
            >
              {t.catalog.profilesTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              {t.catalog.profilesSubtitle}
            </p>
          </div>
        </ScrollReveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {BORROWER_PROFILES_CHECKLIST.map((item) => (
            <StaggerItem key={item.profile} className="h-full">
              <div className="h-full bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-200">
                  <h3 className="text-lg font-bold text-[#0B192C]">{item.profile}</h3>
                  <span className="text-xs font-semibold text-[#008C5A] tabular-nums">
                    {item.scope}
                  </span>
                </div>

                <p className="text-xs font-semibold text-slate-700">
                  {t.catalog.keyRatioLabel} : {item.keyRatio}
                </p>

                <ul className="space-y-2 text-sm text-slate-600">
                  {item.docs.map((doc) => (
                    <li key={doc} className="flex items-start gap-2">
                      <Check
                        className="w-4 h-4 text-[#009963] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>

                <p className="text-xs text-slate-600 pt-3 border-t border-slate-100 leading-relaxed">
                  <span className="font-semibold text-[#0B192C]">
                    {t.catalog.brokerTipLabel} :
                  </span>{' '}
                  {item.brokerTip}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>
    </div>
  );
};
