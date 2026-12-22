import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
} from 'lucide-react';
import {
  ALL_ALLOWED_DURATIONS,
  DEBIT_DAYS,
  DebitDay,
  FINANCING_TIERS,
  FinancingTier,
  LoanSimulation,
  MAX_LOAN_AMOUNT,
  MIN_LOAN_AMOUNT,
  calculateCapitalFromMonthlyBudget,
  getTierForAmount,
} from '../data/loanData';
import { useLanguage } from '../i18n/LanguageContext';

interface LoanSimulatorProps {
  amount: number;
  durationMonths: number;
  debitDay: DebitDay;
  simulation: LoanSimulation;
  onAmountChange: (value: number) => void;
  onDurationChange: (months: number) => void;
  onDebitDayChange: (day: DebitDay) => void;
  onStartApplication: (customAmount?: number, customDuration?: number) => void;
}

type SimulatorMode = 'amount' | 'budget';

const BUDGET_PRESETS = [150, 500, 1500, 5000, 15000, 45000];

export const LoanSimulator: React.FC<LoanSimulatorProps> = ({
  amount,
  durationMonths,
  debitDay,
  simulation,
  onAmountChange,
  onDurationChange,
  onDebitDayChange,
  onStartApplication,
}) => {
  const { t, meta, formatCurrency, formatNumber } = useLanguage();
  const [mode, setMode] = useState<SimulatorMode>('amount');
  const [monthlyBudget, setMonthlyBudget] = useState<number>(450);
  const [budgetDuration, setBudgetDuration] = useState<number>(36);
  const [showSchedule, setShowSchedule] = useState(false);

  const fmtShort = (months: number) =>
    months >= 24 && months % 12 === 0
      ? `${months / 12} ${t.simulator.yearsShort}`
      : `${months} ${t.simulator.monthsShort}`;

  const fmtDuration = (months: number) =>
    months >= 12 && months % 12 === 0
      ? `${months / 12} ${t.simulator.yearsShort} (${months} ${t.simulator.monthsShort})`
      : `${months} ${t.simulator.monthsShort}`;

  const tierName = (id: FinancingTier['id'], fallback: string) =>
    t.simulator.tierNames[id] ?? fallback;

  const tierDelay = (id: FinancingTier['id'], fallback: string) =>
    t.simulator.tierDelays[id] ?? fallback;

  const activeTier: FinancingTier = getTierForAmount(amount);
  const sliderProgress =
    ((amount - activeTier.minAmount) /
      Math.max(1, activeTier.maxAmount - activeTier.minAmount)) *
    100;

  const reverseResult = calculateCapitalFromMonthlyBudget(
    monthlyBudget,
    budgetDuration
  );

  const handleTierSelect = (tier: FinancingTier) => {
    onAmountChange(tier.defaultAmount);
    if (!tier.durationsMonths.includes(durationMonths)) {
      onDurationChange(tier.defaultDuration);
    }
  };

  const handleDirectAmountInput = (raw: string) => {
    const cleaned = raw.replace(/[^\d]/g, '');
    if (!cleaned) {
      onAmountChange(MIN_LOAN_AMOUNT);
      return;
    }
    const parsed = Math.min(MAX_LOAN_AMOUNT, Math.max(MIN_LOAN_AMOUNT, Number(cleaned)));
    onAmountChange(parsed);
    const nextTier = getTierForAmount(parsed);
    if (!nextTier.durationsMonths.includes(durationMonths)) {
      onDurationChange(nextTier.defaultDuration);
    }
  };

  const displaySimulation = mode === 'amount' ? simulation : reverseResult.simulation;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl shadow-[#0B192C]/[0.07] p-5 sm:p-7 lg:p-8">
      {/* Dual-mode Segmented Switcher */}
      <div
        role="tablist"
        aria-label={t.simulator.modeAriaLabel}
        className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl mb-5 sm:mb-6"
      >
        <button
          role="tab"
          aria-selected={mode === 'amount'}
          type="button"
          onClick={() => setMode('amount')}
          className={`min-h-[42px] py-2 px-2.5 text-xs sm:text-sm font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            mode === 'amount'
              ? 'bg-white text-[#0B192C] shadow-sm'
              : 'text-slate-600 hover:text-[#0B192C]'
          }`}
        >
          {t.simulator.byAmount}
        </button>
        <button
          role="tab"
          aria-selected={mode === 'budget'}
          type="button"
          onClick={() => setMode('budget')}
          className={`min-h-[42px] py-2 px-2.5 text-xs sm:text-sm font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            mode === 'budget'
              ? 'bg-white text-[#0B192C] shadow-sm'
              : 'text-slate-600 hover:text-[#0B192C]'
          }`}
        >
          {t.simulator.byMonthly}
        </button>
      </div>

      {mode === 'amount' ? (
        <>
          {/* 4 Scale Tiers */}
          <div className="mb-5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-medium text-slate-500">
                {t.simulator.tierLabel}
              </span>
              <span className="text-xs font-medium text-slate-500 tabular-nums" dir="ltr">
                500 € – 5 000 000 €
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {FINANCING_TIERS.map((tier) => {
                const isSelected = activeTier.id === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => handleTierSelect(tier)}
                    className={`min-h-[48px] px-2.5 py-2 rounded-xl border text-start transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#00C881] bg-[#E8FAF3] text-[#0B192C]'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <span className="block text-[11px] font-bold truncate" dir="ltr">
                      {tier.subtitle}
                    </span>
                    <span className="block text-[10px] text-slate-500 truncate mt-0.5">
                      {tierName(tier.id, tier.label)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Direct Input + Slider */}
          <div>
            <div className="flex items-center justify-between gap-3 mb-3">
              <label
                htmlFor="loan-amount-input"
                className="text-sm font-medium text-slate-700"
              >
                {t.simulator.amountDesired}
              </label>
              <div className="flex items-center border border-slate-300 focus-within:border-[#00C881] rounded-xl px-3 py-1.5 bg-[#F8FAFC]" dir="ltr">
                <input
                  id="loan-amount-input"
                  type="text"
                  inputMode="numeric"
                  value={amount.toLocaleString(meta.intlLocale)}
                  onChange={(e) => handleDirectAmountInput(e.target.value)}
                  aria-label={t.simulator.amountDesired}
                  className="w-32 sm:w-36 text-right text-lg sm:text-2xl font-extrabold text-[#0B192C] bg-transparent focus:outline-none tabular-nums"
                />
                <span className="ml-1.5 text-base sm:text-lg font-bold text-slate-500">
                  €
                </span>
              </div>
            </div>

            <input
              type="range"
              min={activeTier.minAmount}
              max={activeTier.maxAmount}
              step={activeTier.stepAmount}
              value={amount}
              onChange={(e) => onAmountChange(Number(e.target.value))}
              aria-label={`Curseur de montant entre ${activeTier.minAmount} et ${activeTier.maxAmount} euros`}
              className="w-full finfrog-slider"
              style={{
                background: `linear-gradient(to right, #00C881 0%, #00C881 ${Math.min(100, Math.max(0, sliderProgress))}%, #E2E8F0 ${Math.min(100, Math.max(0, sliderProgress))}%, #E2E8F0 100%)`,
              }}
            />

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 mt-3">
              {activeTier.presets.map((preset) => {
                const isActive = amount === preset;
                const label =
                  preset >= 1_000_000
                    ? `${(preset / 1_000_000).toLocaleString('fr-FR')} M€`
                    : preset >= 10_000
                      ? `${preset / 1000} k€`
                      : `${preset.toLocaleString('fr-FR')} €`;

                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onAmountChange(preset)}
                    className={`min-h-[40px] py-2 px-1 text-xs font-semibold rounded-lg transition-colors tabular-nums whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#0B192C] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Duration for Active Tier */}
          <div className="mt-5 sm:mt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-700">
                {t.simulator.durationLabel}
              </span>
              <span className="text-xs text-slate-500">
                {fmtDuration(durationMonths)}
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {activeTier.durationsMonths.map((months) => {
                const active = durationMonths === months;
                return (
                  <button
                    key={months}
                    type="button"
                    onClick={() => onDurationChange(months)}
                    className={`min-h-[40px] py-2 px-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'border-[#0B192C] bg-[#0B192C] text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {fmtShort(months)}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        /* Reverse Simulator Mode: Budget -> Capital */
        <div className="space-y-5">
          <div>
            <div className="flex items-center justify-between gap-3 mb-3">
              <label
                htmlFor="monthly-budget-input"
                className="text-sm font-medium text-slate-700"
              >
                {t.simulator.monthlyIdeal}
              </label>
              <div className="flex items-center border border-slate-300 focus-within:border-[#00C881] rounded-xl px-3 py-1.5 bg-[#F8FAFC]" dir="ltr">
                <input
                  id="monthly-budget-input"
                  type="text"
                  inputMode="numeric"
                  value={monthlyBudget.toLocaleString(meta.intlLocale)}
                  onChange={(e) => {
                    const cleaned = e.target.value.replace(/[^\d]/g, '');
                    const val = cleaned
                      ? Math.min(250_000, Math.max(25, Number(cleaned)))
                      : 25;
                    setMonthlyBudget(val);
                  }}
                  className="w-24 sm:w-28 text-right text-lg sm:text-xl font-extrabold text-[#0B192C] bg-transparent focus:outline-none tabular-nums"
                />
                <span className="ml-1.5 text-xs sm:text-sm font-semibold text-slate-500 whitespace-nowrap">
                  €
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {BUDGET_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setMonthlyBudget(preset)}
                  className={`min-h-[40px] py-2 px-1 text-xs font-semibold rounded-lg transition-colors tabular-nums whitespace-nowrap shrink-0 cursor-pointer ${
                    monthlyBudget === preset
                      ? 'bg-[#0B192C] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                  }`}
                >
                  {preset >= 1000 ? `${preset / 1000} k€` : `${preset} €`}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700 mb-2">
              {t.simulator.durationDesired}
            </span>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
              {ALL_ALLOWED_DURATIONS.filter((d) => d >= 12).map((months) => (
                <button
                  key={months}
                  type="button"
                  onClick={() => setBudgetDuration(months)}
                  className={`min-h-[40px] py-2 px-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    budgetDuration === months
                      ? 'border-[#0B192C] bg-[#0B192C] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {fmtShort(months)}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#E8FAF3] border border-[#00C881] p-4 flex flex-wrap items-center justify-between gap-2 sm:gap-4">
            <div>
              <span className="block text-xs font-medium text-[#0B192C]/75">
                {t.simulator.maxCapital}
              </span>
              <span className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] tabular-nums">
                {formatCurrency(reverseResult.capital, 0)}
              </span>
            </div>
            <span className="text-xs font-semibold text-[#008C5A] text-end">
              {tierName(reverseResult.simulation.tier.id, reverseResult.simulation.tier.label)}
            </span>
          </div>
        </div>
      )}

      {/* Preferred Debit Day */}
      <div className="mt-5">
        <span className="text-xs font-medium text-slate-600 flex items-center gap-1.5 mb-2">
          <Calendar className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          {t.simulator.debitDayLabel}
        </span>
        <div className="grid grid-cols-5 gap-1.5">
          {DEBIT_DAYS.map((day) => {
            const active = debitDay === day;
            return (
              <button
                key={day}
                type="button"
                onClick={() => onDebitDayChange(day)}
                className={`min-h-[40px] py-2 px-1 text-xs font-semibold rounded-lg border transition-colors tabular-nums whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-[#00C881] bg-[#E8FAF3] text-[#0B192C]'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                {day === 1 ? t.simulator.firstDay : `${t.simulator.dayPrefix} ${day}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Financial Breakdown */}
      <div className="mt-6 pt-5 border-t border-slate-200 space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-sm font-medium text-slate-600">
            {t.simulator.installmentLabel} ({displaySimulation.durationMonths}×)
          </span>
          <span className="text-xl sm:text-2xl font-extrabold text-[#009963] tabular-nums">
            {formatCurrency(displaySimulation.monthlyPayment, 2)}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-1 text-[11px] sm:text-xs">
          <div>
            <span className="block text-slate-500">{t.simulator.interestLabel}</span>
            <span className="font-semibold text-[#0B192C] text-xs sm:text-sm tabular-nums">
              {formatCurrency(displaySimulation.totalInterest, 0)}
            </span>
          </div>
          <div>
            <span className="block text-slate-500">{t.simulator.totalDueLabel}</span>
            <span className="font-semibold text-[#0B192C] text-xs sm:text-sm tabular-nums">
              {formatCurrency(displaySimulation.totalDue, 0)}
            </span>
          </div>
          <div>
            <span className="block text-slate-500">{t.simulator.taegLabel}</span>
            <span className="font-semibold text-[#0B192C] text-xs sm:text-sm tabular-nums">
              {formatNumber(displaySimulation.taeg, 2)} %
            </span>
          </div>
        </div>
      </div>

      {/* Expandable Preview Schedule */}
      <div className="mt-4">
        <button
          type="button"
          onClick={() => setShowSchedule((prev) => !prev)}
          aria-expanded={showSchedule}
          className="w-full min-h-[40px] flex items-center justify-between py-2 text-xs font-semibold text-slate-600 hover:text-[#0B192C] transition-colors cursor-pointer"
        >
          <span>{t.simulator.schedulePreview}</span>
          {showSchedule ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {showSchedule && (
          <div className="mt-2 border-t border-slate-100 pt-2.5 space-y-1.5 max-h-44 overflow-y-auto pe-1">
            {displaySimulation.schedule.slice(0, 6).map((item) => (
              <div
                key={item.number}
                className="flex items-center justify-between text-xs py-1 border-b border-slate-100 last:border-b-0"
              >
                <span className="text-slate-600">
                  <span className="font-mono text-slate-400 me-2 tabular-nums">
                    {String(item.number).padStart(2, '0')}
                  </span>
                  {item.dateLabel}
                </span>
                <span className="font-semibold text-[#0B192C] tabular-nums">
                  {formatCurrency(item.amount, 2)}
                </span>
              </div>
            ))}
            {displaySimulation.schedule.length > 6 && (
              <p className="text-[11px] text-slate-500 pt-1">
                … +{displaySimulation.schedule.length - 6} {t.simulator.andNextInstallments}{' '}
                {displaySimulation.schedule[displaySimulation.schedule.length - 1]?.dateLabel}.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Primary CTA */}
      <button
        type="button"
        onClick={() => {
          if (mode === 'budget') {
            onAmountChange(reverseResult.capital);
            onDurationChange(budgetDuration);
            onStartApplication(reverseResult.capital, budgetDuration);
          } else {
            onStartApplication();
          }
        }}
        className="mt-5 w-full min-h-[48px] py-3.5 px-6 bg-[#00C881] hover:bg-[#00B67A] text-[#0B192C] font-bold text-sm sm:text-base rounded-xl transition-colors duration-150 flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <span>
          {t.simulator.requestBtn}{' '}
          {formatCurrency(mode === 'budget' ? reverseResult.capital : amount, 0)}
        </span>
        <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
      </button>

      <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500 text-center">
        <ShieldCheck className="w-4 h-4 text-[#009963] shrink-0" aria-hidden="true" />
        <span>
          {tierDelay(displaySimulation.tier.id, displaySimulation.tier.responseDelay)} ·{' '}
          {t.simulator.noCommitment}
        </span>
      </div>
    </div>
  );
};
