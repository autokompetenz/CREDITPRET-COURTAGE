import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Info } from 'lucide-react';
import {
  ApplicantType,
  evaluateEligibility,
  formatEuro,
  formatShortDuration,
} from '../data/loanData';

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
  const [applicantType, setApplicantType] = useState<ApplicantType>('particulier');
  const [monthlyIncome, setMonthlyIncome] = useState<number>(3600);
  const [monthlyCharges, setMonthlyCharges] = useState<number>(650);
  const [downPayment, setDownPayment] = useState<number>(0);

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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-sm font-semibold text-[#009963] mb-2">
            Test d’éligibilité en 30 secondes
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B192C] tracking-tight text-balance">
            Vérifiez votre capacité de financement avant de déposer un dossier
          </h1>
          <p className="text-slate-600 text-base mt-3">
            Renseignez ces trois paramètres pour connaître immédiatement votre taux
            d’effort prévisionnel et l’enveloppe maximale accessible jusqu’à 5 000 000 €.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* 3-Question Input Card */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
            {/* Q1: Applicant Profile */}
            <div>
              <span className="block text-sm font-bold text-[#0B192C] mb-2.5">
                01. Vous empruntez en tant que
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(
                  [
                    { id: 'particulier', label: 'Particulier' },
                    { id: 'patrimoine', label: 'Investisseur / SCI' },
                    { id: 'entreprise', label: 'Entreprise / Dirigeant' },
                  ] as const
                ).map((item) => {
                  const active = applicantType === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleProfilePreset(item.id)}
                      className={`py-2.5 px-3 text-sm font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

            {/* Q2: Income & Existing Debt */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="elig-income"
                  className="block text-sm font-bold text-[#0B192C] mb-1.5"
                >
                  {applicantType === 'entreprise'
                    ? '02. EBE / Capacité mensuelle (€)'
                    : '02. Revenus mensuels nets (€)'}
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
                  Crédits ou loyers en cours (€ / mois)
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

            {/* Q3: Down Payment */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="elig-downpayment"
                  className="text-sm font-bold text-[#0B192C]"
                >
                  03. Apport personnel mobilisable (€)
                </label>
                <span className="text-xs text-slate-500">
                  Projet simulé : {formatEuro(currentAmount, 0)} sur{' '}
                  {formatShortDuration(currentDuration)}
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
                    ? 'Capacité validée'
                    : assessment.status === 'ajustement'
                      ? 'Ajustement recommandé'
                      : 'Plafond prudentiel atteint'}
                </span>
              </div>

              <h3 className="text-xl font-bold leading-snug text-white">
                {assessment.headline}
              </h3>

              <p className="text-sm text-slate-300 leading-relaxed mt-3">
                {assessment.explanation}
              </p>

              <dl className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-white/15">
                <div>
                  <dt className="text-xs text-slate-400">Taux d’effort estimé</dt>
                  <dd className="text-2xl font-extrabold text-white tabular-nums mt-0.5">
                    {assessment.debtRatioPercent.toFixed(1).replace('.', ',')} %
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Enveloppe max. estimée</dt>
                  <dd className="text-2xl font-extrabold text-[#00C881] tabular-nums mt-0.5">
                    {formatEuro(assessment.maxCapitalEstimate, 0)}
                  </dd>
                </div>
              </dl>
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
                    Simuler {formatEuro(assessment.maxCapitalEstimate, 0)} sur{' '}
                    {formatShortDuration(currentDuration)}
                  </button>
                )}

              <button
                type="button"
                onClick={() => onStartApplication(currentAmount, currentDuration)}
                className="w-full py-3.5 px-5 rounded-xl bg-[#00C881] hover:bg-[#00B67A] text-[#0B192C] text-sm font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Déposer mon dossier ({formatEuro(currentAmount, 0)})</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
