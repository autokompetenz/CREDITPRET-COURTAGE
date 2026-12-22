import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Loader2,
  Lock,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  ApplicantType,
  DEBIT_DAYS,
  DebitDay,
  FRENCH_BANKS,
  LoanApplicationRecord,
  MAX_LOAN_AMOUNT,
  MIN_LOAN_AMOUNT,
  calculateLoanOffer,
  getTierForAmount,
} from '../data/loanData';
import { ElanMark } from './Header';
import { useLanguage } from '../i18n/LanguageContext';

interface FullPageApplicationProps {
  initialAmount: number;
  initialDuration: number;
  initialDebitDay: DebitDay;
  onCancel: () => void;
  onCompleteApplication: (record: LoanApplicationRecord) => void;
}

const PROJECT_PURPOSES = [
  'Trésorerie personnelle',
  'Travaux & Rénovation',
  'Acquisition immobilière',
  'Développement entreprise / BFR',
  'Investissement matériel ou actif',
];

interface ApplicantForm {
  applicantType: ApplicantType;
  firstName: string;
  lastName: string;
  companyName: string;
  siren: string;
  email: string;
  phone: string;
  city: string;
  employmentStatus: string;
  monthlyIncome: string;
  monthlyCharges: string;
}

export const FullPageApplication: React.FC<FullPageApplicationProps> = ({
  initialAmount,
  initialDuration,
  initialDebitDay,
  onCancel,
  onCompleteApplication,
}) => {
  const { t, meta, formatCurrency, formatNumber } = useLanguage();
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  const fmtShort = (months: number) =>
    months >= 24 && months % 12 === 0
      ? `${months / 12} ${t.simulator.yearsShort}`
      : `${months} ${t.simulator.monthsShort}`;

  const fmtDuration = (months: number) =>
    months >= 12 && months % 12 === 0
      ? `${months / 12} ${t.simulator.yearsShort} (${months} ${t.simulator.monthsShort})`
      : `${months} ${t.simulator.monthsShort}`;
  const [amount, setAmount] = useState<number>(initialAmount);
  const [durationMonths, setDurationMonths] = useState<number>(initialDuration);
  const [debitDay, setDebitDay] = useState<DebitDay>(initialDebitDay);
  const [projectPurpose, setProjectPurpose] = useState<string>(
    initialAmount > 750_000
      ? 'Développement entreprise / BFR'
      : initialAmount > 75_000
        ? 'Acquisition immobilière'
        : 'Trésorerie personnelle'
  );

  const [form, setForm] = useState<ApplicantForm>({
    applicantType: initialAmount > 750_000 ? 'entreprise' : 'particulier',
    firstName: '',
    lastName: '',
    companyName: '',
    siren: '',
    email: '',
    phone: '',
    city: '',
    employmentStatus: initialAmount > 750_000 ? 'Dirigeant' : 'CDI',
    monthlyIncome: initialAmount > 750_000 ? '45000' : '3200',
    monthlyCharges: initialAmount > 750_000 ? '4000' : '450',
  });
  const [formErrors, setFormErrors] = useState<
    Partial<Record<keyof ApplicantForm, string>>
  >({});

  const [bankQuery, setBankQuery] = useState('');
  const [selectedBankId, setSelectedBankId] = useState('');
  const [verifyingBank, setVerifyingBank] = useState(false);
  const [bankVerified, setBankVerified] = useState(false);
  const [docsConfirmed, setDocsConfirmed] = useState(false);

  const [contractAccepted, setContractAccepted] = useState(false);
  const [signatureError, setSignatureError] = useState('');
  const [createdRecord, setCreatedRecord] = useState<LoanApplicationRecord | null>(null);

  const tier = getTierForAmount(amount);
  const simulation = calculateLoanOffer(amount, durationMonths, debitDay);
  const needsCorporateFields =
    form.applicantType === 'entreprise' || amount > 750_000;

  const handleAmountChange = (raw: string) => {
    const cleaned = raw.replace(/[^\d]/g, '');
    if (!cleaned) {
      setAmount(MIN_LOAN_AMOUNT);
      return;
    }
    const val = Math.min(MAX_LOAN_AMOUNT, Math.max(MIN_LOAN_AMOUNT, Number(cleaned)));
    setAmount(val);
    const nextTier = getTierForAmount(val);
    if (!nextTier.durationsMonths.includes(durationMonths)) {
      setDurationMonths(nextTier.defaultDuration);
    }
  };

  const validateStep2 = (): boolean => {
    const errors: Partial<Record<keyof ApplicantForm, string>> = {};
    if (!form.firstName.trim()) errors.firstName = 'Prénom requis';
    if (!form.lastName.trim()) errors.lastName = 'Nom requis';
    if (needsCorporateFields && !form.companyName.trim()) {
      errors.companyName = 'Raison sociale requise pour ce palier';
    }
    if (
      needsCorporateFields &&
      form.siren.trim() &&
      !/^\d{9}$/.test(form.siren.replace(/\s+/g, ''))
    ) {
      errors.siren = 'Le numéro SIREN doit comporter 9 chiffres';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Adresse e-mail invalide';
    }
    const cleanPhone = form.phone.replace(/\s+/g, '');
    if (!/^0[1-9]\d{8}$/.test(cleanPhone)) {
      errors.phone = 'Numéro français à 10 chiffres requis (ex. 06 12 34 56 78)';
    }
    if (!form.city.trim()) errors.city = 'Ville requise';
    const incomeNum = Number(form.monthlyIncome);
    if (Number.isNaN(incomeNum) || incomeNum < 600) {
      errors.monthlyIncome = 'Montant mensuel valide requis (≥ 600 €)';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleBankVerify = (bankId: string) => {
    setSelectedBankId(bankId);
    setVerifyingBank(true);
    setBankVerified(false);
    window.setTimeout(() => {
      setVerifyingBank(false);
      setBankVerified(true);
    }, 600);
  };

  const handleFinalize = () => {
    if (!contractAccepted) {
      setSignatureError(t.application.consentError);
      return;
    }
    setSignatureError('');

    const bank = FRENCH_BANKS.find((b) => b.id === selectedBankId);
    const ref = `CPC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const record: LoanApplicationRecord = {
      id: `${Date.now()}`,
      reference: ref,
      createdAt: new Date().toISOString(),
      amount,
      durationMonths,
      debitDay,
      monthlyPayment: simulation.monthlyPayment,
      totalDue: simulation.totalDue,
      taeg: simulation.taeg,
      tierLabel: tier.label,
      projectPurpose,
      status: amount > 75_000 ? 'en_etude' : 'active',
      applicant: {
        applicantType: form.applicantType,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        companyName: form.companyName.trim() || undefined,
        siren: form.siren.trim() || undefined,
        email: form.email.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        employmentStatus: form.employmentStatus,
        monthlyIncome: Number(form.monthlyIncome),
        monthlyCharges: Number(form.monthlyCharges) || 0,
      },
      bankName: bank ? bank.name : 'Compte vérifié',
      schedule: simulation.schedule.map((item) => ({
        ...item,
        paid: false,
      })),
    };

    setCreatedRecord(record);
    onCompleteApplication(record);
    setStep(5);
  };

  const filteredBanks = FRENCH_BANKS.filter((b) =>
    b.name.toLowerCase().includes(bankQuery.toLowerCase())
  );
  const selectedBank = FRENCH_BANKS.find((b) => b.id === selectedBankId);

  return (
    <div className="min-h-screen bg-[#F7F9FB] flex flex-col">
      {/* Dedicated Checkout Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#0B192C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{t.application.backHome}</span>
          </button>

          <div className="flex items-center gap-2 text-sm sm:text-base font-extrabold text-[#0B192C]">
            <ElanMark className="w-7 h-7" />
            <span>CREDITPRET-COURTAGE</span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-500 whitespace-nowrap shrink-0">
            <Lock className="w-3.5 h-3.5 text-[#009963]" aria-hidden="true" />
            <span className="hidden sm:inline">{t.application.encrypted}</span>
          </div>
        </div>

        {/* 4-step progress bar */}
        {step < 5 && (
          <div className="border-t border-slate-100 bg-[#F8FAFC]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between text-xs">
              <div className="flex items-center gap-4 sm:gap-8 overflow-x-auto">
                {t.application.stepLabels.map((label, idx) => {
                  const num = idx + 1;
                  return (
                    <span
                      key={num}
                      className={`font-semibold whitespace-nowrap shrink-0 ${
                        step === num
                          ? 'text-[#0B192C]'
                          : step > num
                            ? 'text-[#009963]'
                            : 'text-slate-400'
                      }`}
                    >
                      {label}
                    </span>
                  );
                })}
              </div>
              <span className="text-slate-500 tabular-nums whitespace-nowrap shrink-0 ms-4">
                {t.application.stepOf} {step} / 4
              </span>
            </div>
          </div>
        )}
      </header>

      {/* Main Split Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-24 sm:py-12">
        {step === 5 && createdRecord ? (
          <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-[#E8FAF3] text-[#009963] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div>
              <p className="text-xs font-mono text-slate-500">
                {t.application.refPrefix} · {createdRecord.reference}
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] mt-1.5">
                {t.application.confirmTitlePrefix}{' '}
                {formatCurrency(createdRecord.amount, 0)}{' '}
                {t.application.confirmTitleSuffix}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 mt-2">
                {createdRecord.amount > 75_000
                  ? t.application.confirmBodyHigh
                  : `${t.application.confirmBodyLow} ${createdRecord.bankName} (${createdRecord.applicant.email}).`}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 text-start text-sm space-y-2.5">
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 shrink-0">{t.application.summaryTierPurpose}</span>
                <span className="font-semibold text-[#0B192C] text-end">
                  {t.simulator.tierNames[tier.id] ?? createdRecord.tierLabel} · {createdRecord.projectPurpose}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 shrink-0">{t.application.summaryMonthly}</span>
                <span className="font-semibold text-[#009963] tabular-nums text-end">
                  {formatCurrency(createdRecord.monthlyPayment, 2)} ({fmtShort(createdRecord.durationMonths)})
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 shrink-0">{t.application.summaryFirstDue}</span>
                <span className="font-semibold text-[#0B192C] text-end">
                  {createdRecord.schedule[0]?.dateLabel}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={onCancel}
                className="w-full sm:w-auto px-6 py-3 bg-[#00C881] hover:bg-[#00B67A] text-[#0B192C] font-bold text-sm rounded-xl transition-colors cursor-pointer"
              >
                {t.application.returnHome}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5 lg:space-y-0 lg:grid lg:grid-cols-12 lg:gap-10 items-start">
            {/* Compact Mobile Summary Bar */}
            <div className="lg:hidden rounded-2xl bg-[#0B192C] text-white p-4 flex items-center justify-between gap-4">
              <div>
                <span className="block text-[11px] text-[#7FFFD0] font-medium">
                  {t.simulator.tierNames[tier.id] ?? tier.label} · {fmtShort(durationMonths)}
                </span>
                <span className="text-xl font-extrabold text-white tabular-nums">
                  {formatCurrency(amount, 0)}
                </span>
              </div>
              <div className="text-end">
                <span className="block text-[11px] text-slate-400">
                  {t.simulator.taegLabel} {formatNumber(simulation.taeg, 2)} %
                </span>
                <span className="text-base font-bold text-[#00C881] tabular-nums">
                  {formatCurrency(simulation.monthlyPayment, 2)}
                </span>
              </div>
            </div>

            {/* Left 7 Columns: Step Form */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-8">
              {step === 1 && (
                <div className="space-y-6">
                  <div>
                    <h1 className="text-xl sm:text-2xl font-extrabold text-[#0B192C]">
                      {t.application.step1Title}
                    </h1>
                    <p className="text-sm text-slate-600 mt-1">
                      {t.application.step1Subtitle}
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="fp-purpose"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {t.application.purposeLabel}
                    </label>
                    <select
                      id="fp-purpose"
                      value={projectPurpose}
                      onChange={(e) => setProjectPurpose(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-[#0B192C] bg-white focus:border-[#00C881] focus:outline-none"
                    >
                      {PROJECT_PURPOSES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="fp-amount"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        {t.application.amountLabel}
                      </label>
                      <div className="flex items-center border border-slate-300 focus-within:border-[#00C881] rounded-xl px-3.5 py-2.5" dir="ltr">
                        <input
                          id="fp-amount"
                          type="text"
                          inputMode="numeric"
                          value={amount.toLocaleString(meta.intlLocale)}
                          onChange={(e) => handleAmountChange(e.target.value)}
                          className="w-full text-base font-bold text-[#0B192C] focus:outline-none tabular-nums"
                        />
                        <span className="text-sm font-bold text-slate-500 ml-2">€</span>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="fp-duration"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        {t.application.durationLabel}
                      </label>
                      <select
                        id="fp-duration"
                        value={durationMonths}
                        onChange={(e) => setDurationMonths(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-[#0B192C] bg-white focus:border-[#00C881] focus:outline-none"
                      >
                        {tier.durationsMonths.map((m) => (
                          <option key={m} value={m}>
                            {fmtDuration(m)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-slate-700 mb-2">
                      {t.application.debitDayLabel}
                    </span>
                    <div className="grid grid-cols-5 gap-2">
                      {DEBIT_DAYS.map((day) => (
                        <button
                          key={day}
                          type="button"
                          onClick={() => setDebitDay(day)}
                          className={`py-2 text-xs font-semibold rounded-xl border transition-colors tabular-nums cursor-pointer ${
                            debitDay === day
                              ? 'border-[#00C881] bg-[#E8FAF3] text-[#0B192C]'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          {day === 1 ? t.simulator.firstDay : `${t.simulator.dayPrefix} ${day}`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="w-full sm:w-auto min-h-[46px] px-6 py-3 bg-[#00C881] hover:bg-[#00B67A] text-[#0B192C] font-bold text-sm rounded-xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>{t.application.continueProfile}</span>
                      <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <h1 className="text-xl sm:text-2xl font-extrabold text-[#0B192C]">
                      {t.application.step2Title}
                    </h1>
                    <p className="text-sm text-slate-600 mt-1">
                      {t.application.step2Subtitle}
                    </p>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-slate-700 mb-2">
                      {t.application.applicantStatus}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'particulier', label: t.eligibility.profileParticulier },
                          { id: 'patrimoine', label: t.eligibility.profilePatrimoine },
                          { id: 'entreprise', label: t.eligibility.profileEntreprise },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setForm({ ...form, applicantType: opt.id })}
                          className={`min-h-[44px] py-2.5 px-3 text-xs sm:text-sm font-semibold rounded-xl border transition-colors whitespace-nowrap cursor-pointer ${
                            form.applicantType === opt.id
                              ? 'border-[#0B192C] bg-[#0B192C] text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.application.firstName}
                      </label>
                      <input
                        type="text"
                        value={form.firstName}
                        onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                        placeholder="Camille"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-[#00C881] focus:outline-none"
                      />
                      {formErrors.firstName && (
                        <p className="text-xs text-rose-600 mt-1">
                          {formErrors.firstName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.application.lastName}
                      </label>
                      <input
                        type="text"
                        value={form.lastName}
                        onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                        placeholder="Laurent"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-[#00C881] focus:outline-none"
                      />
                      {formErrors.lastName && (
                        <p className="text-xs text-rose-600 mt-1">
                          {formErrors.lastName}
                        </p>
                      )}
                    </div>

                    {needsCorporateFields && (
                      <>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            {t.application.companyName}
                          </label>
                          <input
                            type="text"
                            value={form.companyName}
                            onChange={(e) =>
                              setForm({ ...form, companyName: e.target.value })
                            }
                            placeholder="Atelier Mercier SAS"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-[#00C881] focus:outline-none"
                          />
                          {formErrors.companyName && (
                            <p className="text-xs text-rose-600 mt-1">
                              {formErrors.companyName}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            {t.application.siren}
                          </label>
                          <input
                            type="text"
                            maxLength={9}
                            value={form.siren}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                siren: e.target.value.replace(/\D/g, ''),
                              })
                            }
                            placeholder="812345678"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:border-[#00C881] focus:outline-none"
                          />
                          {formErrors.siren && (
                            <p className="text-xs text-rose-600 mt-1">
                              {formErrors.siren}
                            </p>
                          )}
                        </div>
                      </>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.application.email}
                      </label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="camille.laurent@exemple.fr"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-[#00C881] focus:outline-none"
                      />
                      {formErrors.email && (
                        <p className="text-xs text-rose-600 mt-1">{formErrors.email}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.application.phone}
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="06 12 34 56 78"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm tabular-nums focus:border-[#00C881] focus:outline-none"
                      />
                      {formErrors.phone && (
                        <p className="text-xs text-rose-600 mt-1">{formErrors.phone}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.application.city}
                      </label>
                      <input
                        type="text"
                        value={form.city}
                        onChange={(e) => setForm({ ...form, city: e.target.value })}
                        placeholder="Paris"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-[#00C881] focus:outline-none"
                      />
                      {formErrors.city && (
                        <p className="text-xs text-rose-600 mt-1">{formErrors.city}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {needsCorporateFields
                          ? t.application.ebeLabel
                          : t.application.incomeLabel}
                      </label>
                      <input
                        type="number"
                        min={600}
                        step={100}
                        value={form.monthlyIncome}
                        onChange={(e) =>
                          setForm({ ...form, monthlyIncome: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm tabular-nums focus:border-[#00C881] focus:outline-none"
                      />
                      {formErrors.monthlyIncome && (
                        <p className="text-xs text-rose-600 mt-1">
                          {formErrors.monthlyIncome}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="min-h-[44px] inline-flex items-center justify-center sm:justify-start gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B192C] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                      <span>{t.application.back}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (validateStep2()) setStep(3);
                      }}
                      className="w-full sm:w-auto min-h-[46px] px-6 py-3 bg-[#00C881] hover:bg-[#00B67A] text-[#0B192C] font-bold text-sm rounded-xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>{t.application.continueBank}</span>
                      <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <div>
                    <h1 className="text-xl sm:text-2xl font-extrabold text-[#0B192C]">
                      {t.application.step3Title}
                    </h1>
                    <p className="text-sm text-slate-600 mt-1">
                      {t.application.step3Subtitle}
                    </p>
                  </div>

                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={bankQuery}
                      onChange={(e) => setBankQuery(e.target.value)}
                      placeholder={t.application.searchBankPlaceholder}
                      className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-[#00C881] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {filteredBanks.map((bank) => (
                      <button
                        key={bank.id}
                        type="button"
                        onClick={() => handleBankVerify(bank.id)}
                        className={`p-3 rounded-xl border text-start transition-colors flex items-center gap-2.5 cursor-pointer ${
                          selectedBankId === bank.id
                            ? 'border-[#00C881] bg-[#E8FAF3]'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <span
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0"
                          style={{ backgroundColor: bank.color }}
                        >
                          {bank.short}
                        </span>
                        <span className="text-xs font-semibold text-[#0B192C] truncate">
                          {bank.name}
                        </span>
                      </button>
                    ))}
                  </div>

                  {verifyingBank && (
                    <div className="p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] flex items-center gap-3 text-sm text-slate-700">
                      <Loader2 className="w-5 h-5 text-[#009963] animate-spin shrink-0" />
                      <span>
                        {t.application.verifyingPrefix} {selectedBank?.name}...
                      </span>
                    </div>
                  )}

                  {bankVerified && selectedBank && (
                    <div className="p-4 rounded-xl border border-[#00C881] bg-[#E8FAF3] flex items-start gap-3 text-sm text-[#0B192C]">
                      <CheckCircle2 className="w-5 h-5 text-[#009963] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">
                          {t.application.syncedPrefix} {selectedBank.name}{' '}
                          {t.application.syncedSuffix}
                        </p>
                        <p className="text-xs text-slate-700 mt-0.5 tabular-nums">
                          {formatCurrency(amount, 0)}
                        </p>
                      </div>
                    </div>
                  )}

                  <label className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={docsConfirmed}
                      onChange={(e) => setDocsConfirmed(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#00C881]"
                    />
                    <span className="text-xs text-slate-700 leading-relaxed">
                      {amount > 75_000
                        ? t.application.docsConfirmHigh
                        : t.application.docsConfirmLow}
                    </span>
                  </label>

                  <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="min-h-[44px] inline-flex items-center justify-center sm:justify-start gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B192C] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                      <span>{t.application.back}</span>
                    </button>
                    <button
                      type="button"
                      disabled={!bankVerified || !docsConfirmed}
                      onClick={() => setStep(4)}
                      className="w-full sm:w-auto min-h-[46px] px-6 py-3 bg-[#00C881] hover:bg-[#00B67A] disabled:bg-slate-200 disabled:text-slate-400 text-[#0B192C] font-bold text-sm rounded-xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <span>{t.application.continueValidation}</span>
                      <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                    </button>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-5">
                  <div className="p-4 rounded-xl bg-[#E8FAF3] border border-[#00C881] flex items-start gap-3">
                    <FileCheck2 className="w-6 h-6 text-[#009963] shrink-0 mt-0.5" />
                    <div>
                      <h1 className="font-bold text-[#0B192C] text-base sm:text-lg">
                        {t.application.step4TitlePrefix}{' '}
                        {t.simulator.tierNames[tier.id] ?? tier.label}
                      </h1>
                      <p className="text-xs sm:text-sm text-slate-700 mt-1">
                        {form.firstName} {form.lastName}
                        {form.companyName ? ` · ${form.companyName}` : ''} —{' '}
                        {formatCurrency(amount, 0)} / {fmtDuration(durationMonths)}{' '}
                        {t.application.step4Ready}
                      </p>
                    </div>
                  </div>

                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={contractAccepted}
                      onChange={(e) => {
                        setContractAccepted(e.target.checked);
                        if (e.target.checked) setSignatureError('');
                      }}
                      className="mt-0.5 w-4 h-4 accent-[#00C881]"
                    />
                    <span className="text-xs text-slate-700 leading-relaxed">
                      {t.application.consentLabel} {selectedBank?.name}.
                    </span>
                  </label>

                  {signatureError && (
                    <p className="text-xs font-medium text-rose-600">{signatureError}</p>
                  )}

                  <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="min-h-[44px] inline-flex items-center justify-center sm:justify-start gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B192C] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                      <span>{t.application.back}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleFinalize}
                      className="w-full sm:w-auto min-h-[46px] px-6 py-3 bg-[#00C881] hover:bg-[#00B67A] text-[#0B192C] font-bold text-sm rounded-xl transition-colors cursor-pointer"
                    >
                      {t.application.submitFinal}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right 5 Columns: Sticky Permanent Summary (Desktop) */}
            <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-32 bg-[#0B192C] text-white rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="pb-4 border-b border-white/15">
                <p className="text-xs font-semibold text-[#7FFFD0]">
                  {t.application.sidebarTitle}
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1 tabular-nums">
                  {formatCurrency(amount, 0)}
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  {t.simulator.tierNames[tier.id] ?? tier.label} · {projectPurpose}
                </p>
              </div>

              <dl className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-400">{t.application.sidebarMonthly}</dt>
                  <dd className="font-bold text-[#00C881] text-lg tabular-nums">
                    {formatCurrency(simulation.monthlyPayment, 2)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">{t.application.sidebarDuration}</dt>
                  <dd className="font-semibold text-white">
                    {fmtDuration(durationMonths)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">{t.application.sidebarDebitDay}</dt>
                  <dd className="font-semibold text-white">
                    {debitDay === 1 ? t.simulator.firstDay : `${t.simulator.dayPrefix} ${debitDay}`}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">{t.application.sidebarTaeg}</dt>
                  <dd className="font-semibold text-white tabular-nums">
                    {formatNumber(simulation.taeg, 2)} %
                  </dd>
                </div>
                <div className="flex justify-between pt-3 border-t border-white/15">
                  <dt className="text-slate-300">{t.application.sidebarInterest}</dt>
                  <dd className="font-semibold text-white tabular-nums">
                    {formatCurrency(simulation.totalInterest, 0)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-300">{t.application.sidebarTotal}</dt>
                  <dd className="font-bold text-white tabular-nums">
                    {formatCurrency(simulation.totalDue, 0)}
                  </dd>
                </div>
              </dl>

              <div className="pt-4 border-t border-white/15 text-xs text-slate-300 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#00C881] shrink-0 mt-0.5" />
                <span>
                  {t.simulator.tierDelays[tier.id] ?? tier.responseDelay}.{' '}
                  {t.application.sidebarFooter}
                </span>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
};
