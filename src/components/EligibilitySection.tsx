import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Info, Scale } from 'lucide-react';
import {
  ApplicantType,
  BANKING_CRITERIA,
  evaluateEligibility,
} from '../data/loanData';
import { ScrollReveal, StaggerGrid, StaggerItem } from './MotionPrimitives';
import { useLanguage } from '../i18n/LanguageContext';

interface EligibilitySectionProps {
  currentAmount: number;
  currentDuration: number;
  onApplyRecommendation: (amount: number, duration: number) => void;
  onStartApplication: (amount: number, duration: number) => void;
}

export const EligibilitySection: React.FC<EligibilitySectionProps> = ({
  currentAmount,
  currentDuration,
  onApplyRecommendation,
  onStartApplication,
}) => {
  const { t, formatCurrency, formatNumber } = useLanguage();
  const [applicantType, setApplicantType] = useState<ApplicantType>('particulier');
  const [monthlyIncome, setMonthlyIncome] = useState<number>(3600);
  const [monthlyCharges, setMonthlyCharges] = useState<number>(650);
  const [downPayment, setDownPayment] = useState<number>(0);

  const fmtShort = (months: number) =>
    months >= 24 && months % 12 === 0
      ? `${months / 12} ${t.simulator.yearsShort}`
      : `${months} ${t.simulator.monthsShort}`;

  const assessment = evaluateEligibility({
    applicantType,
    monthlyIncome,
    monthlyCharges,
    downPayment,
    requestedAmount: currentAmount,
    durationMonths: currentDuration,
  });

  const handleProfilePreset = (type: ApplicantType) => {
    setApplicantType(type);
    if (type === 'particulier' && monthlyIncome > 20_000) {
      setMonthlyIncome(3600);
      setMonthlyCharges(650);
    } else if (type === 'entreprise' && monthlyIncome < 15_000) {
      setMonthlyIncome(45_000);
      setMonthlyCharges(6_000);
    } else if (type === 'patrimoine' && monthlyIncome < 8_000) {
      setMonthlyIncome(12_000);
      setMonthlyCharges(2_000);
    }
  };

  return (
    <section id="eligibilite" className="py-12 sm:py-16 bg-[#F7F9FB] min-h-[calc(100vh-12rem)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div>
          <ScrollReveal yOffset={18}>
            <div className="max-w-2xl mb-10">
              <p className="text-sm font-semibold text-[#009963] mb-2">
                {t.eligibility.kicker}
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B192C] tracking-tight text-balance">
                {t.eligibility.title}
              </h1>
              <p className="text-slate-600 text-base mt-3 leading-relaxed">
                {t.eligibility.subtitle}
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* 3-Question Input Card */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
              <div>
                <span className="block text-sm font-bold text-[#0B192C] mb-2.5">
                  {t.eligibility.q1Label}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'particulier', label: t.eligibility.profileParticulier },
                      { id: 'patrimoine', label: t.eligibility.profilePatrimoine },
                      { id: 'entreprise', label: t.eligibility.profileEntreprise },
                    ] as const
                  ).map((item) => {
                    const active = applicantType === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleProfilePreset(item.id)}
                        className={`min-h-[44px] py-2.5 px-3 text-sm font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'border-[#0B192C] bg-[#0B192C] text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="elig-income"
                    className="block text-sm font-bold text-[#0B192C] mb-1.5"
                  >
                    {applicantType === 'entreprise'
                      ? t.eligibility.q2Ebe
                      : t.eligibility.q2Income}
                  </label>
                  <input
                    id="elig-income"
                    type="number"
                    min={500}
                    step={100}
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(Math.max(0, Number(e.target.value)))}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-base font-semibold text-[#0B192C] focus:border-[#00C881] focus:outline-none tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="elig-charges"
                    className="block text-sm font-bold text-[#0B192C] mb-1.5"
                  >
                    {t.eligibility.chargesLabel}
                  </label>
                  <input
                    id="elig-charges"
                    type="number"
                    min={0}
                    step={50}
                    value={monthlyCharges}
                    onChange={(e) => setMonthlyCharges(Math.max(0, Number(e.target.value)))}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-base font-semibold text-[#0B192C] focus:border-[#00C881] focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="elig-downpayment"
                    className="text-sm font-bold text-[#0B192C]"
                  >
                    {t.eligibility.q3Label}
                  </label>
                  <span className="text-xs text-slate-500">
                    {t.eligibility.simulatedProject} : {formatCurrency(currentAmount, 0)}{' '}
                    {t.catalog.onLabel} {fmtShort(currentDuration)}
                  </span>
                </div>
                <input
                  id="elig-downpayment"
                  type="number"
                  min={0}
                  step={500}
                  value={downPayment}
                  onChange={(e) => setDownPayment(Math.max(0, Number(e.target.value)))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-base font-semibold text-[#0B192C] focus:border-[#00C881] focus:outline-none tabular-nums"
                />
              </div>
            </div>

            {/* Real-Time Assessment Output */}
            <div className="lg:col-span-5 bg-[#0B192C] text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#7FFFD0] mb-3">
                  {assessment.status === 'favorable' ? (
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Info className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {assessment.status === 'favorable'
                      ? t.eligibility.statusFavorable
                      : assessment.status === 'ajustement'
                        ? t.eligibility.statusAdjustment
                        : t.eligibility.statusInsufficient}
                  </span>
                </div>

                <h2 className="text-xl font-bold leading-snug text-white">
                  {assessment.status === 'favorable'
                    ? t.eligibility.headlineFavorable
                    : assessment.status === 'ajustement'
                      ? t.eligibility.headlineAdjustment
                      : t.eligibility.headlineInsufficient}
                </h2>

                <p className="text-sm text-slate-300 leading-relaxed mt-3">
                  {assessment.explanation}
                </p>

                <dl className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-white/15">
                  <div>
                    <dt className="text-xs text-slate-400">{t.eligibility.debtRatioLabel}</dt>
                    <dd className="text-2xl font-extrabold text-white tabular-nums mt-0.5">
                      {formatNumber(assessment.debtRatioPercent, 1)} %
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-400">{t.eligibility.maxEstimateLabel}</dt>
                    <dd className="text-xl sm:text-2xl font-extrabold text-[#00C881] tabular-nums mt-0.5">
                      {formatCurrency(assessment.maxCapitalEstimate, 0)}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5">
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1.5 tabular-nums">
                    <span>0 %</span>
                    <span>
                      {t.eligibility.refThreshold} : {applicantType === 'entreprise' ? '45 %' : '35 %'}
                    </span>
                    <span>60 %+</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        assessment.status === 'favorable'
                          ? 'bg-[#00C881]'
                          : assessment.status === 'ajustement'
                            ? 'bg-amber-400'
                            : 'bg-rose-400'
                      }`}
                      style={{
                        width: `${Math.min(100, Math.round((assessment.debtRatioPercent / 60) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-8 space-y-2.5">
                {assessment.status !== 'favorable' &&
                  assessment.maxCapitalEstimate >= 500 && (
                    <button
                      type="button"
                      onClick={() =>
                        onApplyRecommendation(
                          assessment.maxCapitalEstimate,
                          currentDuration
                        )
                      }
                      className="w-full py-3 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      {t.eligibility.applyRecBtn}{' '}
                      {formatCurrency(assessment.maxCapitalEstimate, 0)}{' '}
                      {t.catalog.onLabel} {fmtShort(currentDuration)}
                    </button>
                  )}

                <button
                  type="button"
                  onClick={() => onStartApplication(currentAmount, currentDuration)}
                  className="w-full py-3.5 px-5 rounded-xl bg-[#00C881] hover:bg-[#00B67A] text-[#0B192C] text-sm font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>
                    {t.eligibility.submitBtn} ({formatCurrency(currentAmount, 0)})
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 6 Banking Criteria Explained */}
        <div className="pt-4">
          <ScrollReveal>
            <div className="max-w-2xl mb-8">
              <h2 className="text-2xl font-extrabold text-[#0B192C]">
                {t.eligibility.criteriaTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2">
                {t.eligibility.criteriaSubtitle}
              </p>
            </div>
          </ScrollReveal>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {BANKING_CRITERIA.map((item, idx) => (
              <StaggerItem key={item.title} className="h-full">
                <div className="h-full bg-white rounded-2xl border border-slate-200 p-6">
                  <span className="font-mono text-xs font-bold text-[#009963]">
                    0{idx + 1}.
                  </span>
                  <h3 className="text-base font-bold text-[#0B192C] mt-1">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mt-2">
                    {item.summary}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>

        {/* French Legal Consumer Protections */}
        <ScrollReveal>
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col md:flex-row gap-6 items-start">
            <Scale className="w-6 h-6 text-[#009963] shrink-0 mt-1" aria-hidden="true" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-600 leading-relaxed">
              <div>
                <h3 className="font-bold text-[#0B192C] mb-1">
                  {t.eligibility.lagardeTitle}
                </h3>
                <p>{t.eligibility.lagardeBody}</p>
              </div>
              <div>
                <h3 className="font-bold text-[#0B192C] mb-1">
                  {t.eligibility.scrivenerTitle}
                </h3>
                <p>{t.eligibility.scrivenerBody}</p>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

