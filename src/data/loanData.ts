export type DebitDay = 1 | 5 | 10 | 15 | 28;
export type ApplicantType = 'particulier' | 'entreprise' | 'patrimoine';

export type FinancingTierId = 'express' | 'perso' | 'immo' | 'corporate';

export interface FinancingTier {
  id: FinancingTierId;
  label: string;
  subtitle: string;
  minAmount: number;
  maxAmount: number;
  stepAmount: number;
  presets: number[];
  durationsMonths: number[];
  defaultAmount: number;
  defaultDuration: number;
  nominalRate: number;
  responseDelay: string;
  documentationNote: string;
}

export interface Installment {
  number: number;
  dateLabel: string;
  isoDate: string;
  amount: number;
  principal: number;
  interest: number;
}

export interface LoanSimulation {
  amount: number;
  durationMonths: number;
  debitDay: DebitDay;
  tier: FinancingTier;
  monthlyPayment: number;
  totalInterest: number;
  totalDue: number;
  taeg: number;
  nominalRate: number;
  schedule: Installment[];
}

export interface LoanApplicationRecord {
  id: string;
  reference: string;
  createdAt: string;
  amount: number;
  durationMonths: number;
  debitDay: DebitDay;
  monthlyPayment: number;
  totalDue: number;
  taeg: number;
  tierLabel: string;
  projectPurpose: string;
  status: 'en_etude' | 'active' | 'repaid';
  applicant: {
    applicantType: ApplicantType;
    firstName: string;
    lastName: string;
    companyName?: string;
    siren?: string;
    email: string;
    phone: string;
    city: string;
    employmentStatus: string;
    monthlyIncome: number;
    monthlyCharges: number;
  };
  bankName: string;
  schedule: (Installment & { paid: boolean })[];
}

export const MIN_LOAN_AMOUNT = 500;
export const MAX_LOAN_AMOUNT = 5_000_000;
export const DEBIT_DAYS: DebitDay[] = [1, 5, 10, 15, 28];

export const FINANCING_TIERS: FinancingTier[] = [
  {
    id: 'express',
    label: 'Trésorerie Express',
    subtitle: '500 € – 10 000 €',
    minAmount: 500,
    maxAmount: 10_000,
    stepAmount: 250,
    presets: [500, 1500, 3000, 5000, 7500, 10000],
    durationsMonths: [3, 6, 12, 24, 36],
    defaultAmount: 3000,
    defaultDuration: 12,
    nominalRate: 0.068,
    responseDelay: 'Accord sous 24h ouvrées',
    documentationNote: '100 % sans papier via connexion bancaire sécurisée',
  },
  {
    id: 'perso',
    label: 'Projet & Mobilité',
    subtitle: '10 000 € – 75 000 €',
    minAmount: 10_000,
    maxAmount: 75_000,
    stepAmount: 1000,
    presets: [12000, 20000, 35000, 50000, 65000, 75000],
    durationsMonths: [12, 24, 36, 48, 60, 84],
    defaultAmount: 25000,
    defaultDuration: 36,
    nominalRate: 0.049,
    responseDelay: 'Réponse de principe immédiate',
    documentationNote: 'Open Banking + pièce d’identité',
  },
  {
    id: 'immo',
    label: 'Immobilier & Patrimoine',
    subtitle: '75 000 € – 750 000 €',
    minAmount: 75_000,
    maxAmount: 750_000,
    stepAmount: 5000,
    presets: [100000, 200000, 350000, 500000, 650000, 750000],
    durationsMonths: [60, 120, 180, 240, 300],
    defaultAmount: 250000,
    defaultDuration: 180,
    nominalRate: 0.0365,
    responseDelay: 'Étude dédiée sous 48h',
    documentationNote: 'Conseiller patrimonial dédié & signature sécurisée',
  },
  {
    id: 'corporate',
    label: 'Grands Projets & Entreprises',
    subtitle: '750 000 € – 5 000 000 €',
    minAmount: 750_000,
    maxAmount: 5_000_000,
    stepAmount: 50_000,
    presets: [1_000_000, 1_500_000, 2_000_000, 3_000_000, 4_000_000, 5_000_000],
    durationsMonths: [36, 60, 84, 120, 180, 240],
    defaultAmount: 1_500_000,
    defaultDuration: 120,
    nominalRate: 0.0395,
    responseDelay: 'Comité d’engagement sous 72h',
    documentationNote: 'Structuration sur mesure jusqu’à 5 000 000 €',
  },
];

export const ALL_ALLOWED_DURATIONS = [
  3, 6, 12, 24, 36, 48, 60, 84, 120, 180, 240, 300,
] as const;

const MONTH_NAMES_FR = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];

export function formatEuro(value: number, decimals = 2): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatDurationLabel(months: number): string {
  if (months < 24) return `${months} mois`;
  const years = months / 12;
  if (Number.isInteger(years)) {
    return `${years} ans (${months} mois)`;
  }
  return `${months} mois`;
}

export function formatShortDuration(months: number): string {
  if (months < 24) return `${months} mois`;
  const years = months / 12;
  return Number.isInteger(years) ? `${years} ans` : `${months} m.`;
}

export function getTierForAmount(amount: number): FinancingTier {
  if (amount <= 10_000) return FINANCING_TIERS[0];
  if (amount <= 75_000) return FINANCING_TIERS[1];
  if (amount <= 750_000) return FINANCING_TIERS[2];
  return FINANCING_TIERS[3];
}

/**
 * Computes exact French annuity amortization from 500 € up to 5 000 000 €.
 */
export function calculateLoanOffer(
  rawAmount: number,
  durationMonths: number,
  debitDay: DebitDay,
  referenceDate: Date = new Date()
): LoanSimulation {
  const amount = Math.min(MAX_LOAN_AMOUNT, Math.max(MIN_LOAN_AMOUNT, Math.round(rawAmount)));
  const tier = getTierForAmount(amount);
  const nominalRate = tier.nominalRate;
  const monthlyRate = nominalRate / 12;

  const rawMonthly =
    (amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -durationMonths));
  const monthlyPayment = Math.round(rawMonthly * 100) / 100;

  let remainingPrincipal = amount;
  const schedule: Installment[] = [];
  let accumulatedTotal = 0;

  const startMonthOffset = referenceDate.getDate() > debitDay ? 2 : 1;

  for (let i = 0; i < durationMonths; i++) {
    const targetDate = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth() + startMonthOffset + i,
      debitDay
    );
    const interest = Math.round(remainingPrincipal * monthlyRate * 100) / 100;
    const isLast = i === durationMonths - 1;
    const principal = isLast
      ? Math.round(remainingPrincipal * 100) / 100
      : Math.round((monthlyPayment - interest) * 100) / 100;
    const paymentAmount = isLast
      ? Math.round((principal + interest) * 100) / 100
      : monthlyPayment;

    remainingPrincipal = Math.max(0, remainingPrincipal - principal);
    accumulatedTotal += paymentAmount;

    const dayStr = targetDate.getDate() === 1 ? '1er' : String(targetDate.getDate());
    const dateLabel = `${dayStr} ${MONTH_NAMES_FR[targetDate.getMonth()]} ${targetDate.getFullYear()}`;
    const isoDate = targetDate.toISOString().split('T')[0];

    schedule.push({
      number: i + 1,
      dateLabel,
      isoDate,
      amount: paymentAmount,
      principal,
      interest,
    });
  }

  const totalDue = Math.round(accumulatedTotal * 100) / 100;
  const totalInterest = Math.round((totalDue - amount) * 100) / 100;
  const taeg = Math.round((Math.pow(1 + monthlyRate, 12) - 1) * 10000) / 100;

  return {
    amount,
    durationMonths,
    debitDay,
    tier,
    monthlyPayment,
    totalInterest,
    totalDue,
    taeg,
    nominalRate: Math.round(nominalRate * 10000) / 100,
    schedule,
  };
}

/**
 * Reverse simulator: given a target monthly payment and duration, computes
 * the maximum financeable capital up to 5 000 000 €.
 */
export function calculateCapitalFromMonthlyBudget(
  targetMonthlyPayment: number,
  durationMonths: number
): { capital: number; simulation: LoanSimulation } {
  // Determine approximate rate tier iteratively
  let estimatedRate = 0.049;
  for (let iter = 0; iter < 3; iter++) {
    const r = estimatedRate / 12;
    const rawCap = targetMonthlyPayment * ((1 - Math.pow(1 + r, -durationMonths)) / r);
    const tier = getTierForAmount(Math.min(MAX_LOAN_AMOUNT, Math.max(MIN_LOAN_AMOUNT, rawCap)));
    estimatedRate = tier.nominalRate;
  }

  const r = estimatedRate / 12;
  const rawCapital = targetMonthlyPayment * ((1 - Math.pow(1 + r, -durationMonths)) / r);
  // Round cleanly based on scale
  const roundedCapital =
    rawCapital >= 100_000
      ? Math.round(rawCapital / 1000) * 1000
      : rawCapital >= 10_000
        ? Math.round(rawCapital / 500) * 500
        : Math.round(rawCapital / 50) * 50;

  const clampedCapital = Math.min(
    MAX_LOAN_AMOUNT,
    Math.max(MIN_LOAN_AMOUNT, roundedCapital)
  );

  return {
    capital: clampedCapital,
    simulation: calculateLoanOffer(clampedCapital, durationMonths, 5),
  };
}

export interface EligibilityAssessment {
  status: 'favorable' | 'ajustement' | 'insuffisant';
  headline: string;
  debtRatioPercent: number;
  maxMonthlyCapacity: number;
  maxCapitalEstimate: number;
  explanation: string;
}

/**
 * 30-second transparent eligibility calculator based on French HCSF (35%) &
 * corporate DSCR rules, scaled up to 5 000 000 €.
 */
export function evaluateEligibility(params: {
  applicantType: ApplicantType;
  monthlyIncome: number;
  monthlyCharges: number;
  downPayment: number;
  requestedAmount: number;
  durationMonths: number;
}): EligibilityAssessment {
  const {
    applicantType,
    monthlyIncome,
    monthlyCharges,
    downPayment,
    requestedAmount,
    durationMonths,
  } = params;

  const netToFinance = Math.max(MIN_LOAN_AMOUNT, requestedAmount - downPayment);
  const sim = calculateLoanOffer(netToFinance, durationMonths, 5);

  const ratioLimit = applicantType === 'entreprise' ? 0.45 : 0.35;
  const safeIncome = Math.max(1, monthlyIncome);
  const totalMonthlyOutflow = monthlyCharges + sim.monthlyPayment;
  const debtRatioPercent = Math.round((totalMonthlyOutflow / safeIncome) * 1000) / 10;

  const maxTotalMonthlyAllowed = safeIncome * ratioLimit;
  const maxNewMonthly = Math.max(0, maxTotalMonthlyAllowed - monthlyCharges);
  const { capital: maxCapitalFromIncome } =
    maxNewMonthly >= 25
      ? calculateCapitalFromMonthlyBudget(maxNewMonthly, durationMonths)
      : { capital: 0 };

  const maxCapitalEstimate = Math.min(
    MAX_LOAN_AMOUNT,
    maxCapitalFromIncome + downPayment
  );

  if (debtRatioPercent <= ratioLimit * 100) {
    return {
      status: 'favorable',
      headline: 'Éligibilité favorable sur ce plan de financement',
      debtRatioPercent,
      maxMonthlyCapacity: Math.round(maxNewMonthly),
      maxCapitalEstimate,
      explanation: `Avec un taux d’effort estimé à ${debtRatioPercent.toFixed(1).replace('.', ',')} % (seuil de référence ${Math.round(ratioLimit * 100)} %), votre capacité de remboursement couvre confortablement la mensualité de ${formatEuro(sim.monthlyPayment)}.`,
    };
  }

  if (debtRatioPercent <= ratioLimit * 100 + 8) {
    return {
      status: 'ajustement',
      headline: 'Financement possible en allongeant la durée ou avec apport',
      debtRatioPercent,
      maxMonthlyCapacity: Math.round(maxNewMonthly),
      maxCapitalEstimate,
      explanation: `Votre taux d’effort atteint ${debtRatioPercent.toFixed(1).replace('.', ',')} %. Allonger la durée de remboursement ou ajuster le capital vers ${formatEuro(maxCapitalEstimate, 0)} permet de sécuriser votre accord.`,
    };
  }

  return {
    status: 'insuffisant',
    headline: 'Capacité mensuelle dépassée pour ce montant',
    debtRatioPercent,
    maxMonthlyCapacity: Math.round(maxNewMonthly),
    maxCapitalEstimate,
    explanation: `Les revenus déclarés ne permettent pas de soutenir ${formatEuro(sim.monthlyPayment)} / mois dans la limite prudentielle. Votre enveloppe maximale recommandée sur ${formatShortDuration(durationMonths)} est de ${formatEuro(maxCapitalEstimate, 0)}.`,
  };
}

export interface BankOption {
  id: string;
  name: string;
  short: string;
  color: string;
}

export const FRENCH_BANKS: BankOption[] = [
  { id: 'bourso', name: 'BoursoBank', short: 'BB', color: '#E20074' },
  { id: 'bnp', name: 'BNP Paribas', short: 'BNP', color: '#00915A' },
  { id: 'ca', name: 'Crédit Agricole', short: 'CA', color: '#007D8F' },
  { id: 'sg', name: 'Société Générale', short: 'SG', color: '#E60028' },
  { id: 'lcl', name: 'LCL', short: 'LCL', color: '#1A3673' },
  { id: 'ce', name: "Caisse d'Épargne", short: 'CE', color: '#D31E29' },
  { id: 'cm', name: 'Crédit Mutuel', short: 'CM', color: '#004E9E' },
  { id: 'qonto', name: 'Qonto (Pro)', short: 'QT', color: '#0B192C' },
  { id: 'lbp', name: 'La Banque Postale', short: 'LBP', color: '#004B93' },
];

export interface Testimonial {
  id: string;
  name: string;
  city: string;
  avatar: string;
  loanContext: string;
  date: string;
  quote: string;
  outcome: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'camille',
    name: 'Camille Laurent',
    city: 'Lyon',
    avatar: '/src/assets/images/finfrog_avatar_camille_1797270726005.jpg',
    loanContext: '15 000 € sur 36 mois · Travaux & aménagement',
    date: 'Il y a 3 jours',
    quote:
      "Le simulateur inversé m'a permis de fixer exactement 450 €/mois sans toucher à mon épargne de précaution. Le parcours pleine page est limpide et le récapitulatif reste sous les yeux à chaque étape.",
    outcome: 'Accord obtenu sous 24h via Open Banking, zéro papier.',
  },
  {
    id: 'thomas',
    name: 'Thomas Mercier',
    city: 'Nantes',
    avatar: '/src/assets/images/finfrog_avatar_thomas_1797270726185.jpg',
    loanContext: '1 250 000 € sur 10 ans · Croissance industrielle PME',
    date: 'Il y a 1 semaine',
    quote:
      "Nous avions besoin de financer deux lignes de production et un bâtiment logistique. Le test d'éligibilité initial puis la constitution du dossier jusqu'à 1,25 M€ nous ont évité des semaines d'allers-retours bancaires.",
    outcome: 'Dossier structuré en 48h avec suivi personnalisé par un conseiller.',
  },
  {
    id: 'sarah',
    name: 'Sarah Benali',
    city: 'Bordeaux',
    avatar: '/src/assets/images/finfrog_avatar_sarah_1797270726994.jpg',
    loanContext: '340 000 € sur 15 ans · Acquisition immobilière',
    date: 'Il y a 2 semaines',
    quote:
      "J'ai comparé plusieurs durées pour respecter mon seuil de 35 % d'endettement avant de déposer mon dossier. Pouvoir ajuster mon jour de prélèvement au 5 du mois directement en ligne est très rassurant.",
    outcome: 'TAEG transparent et échéancier consultable à tout moment.',
  },
];

export interface FaqItem {
  id: string;
  category: 'Montants & Paliers' | 'Éligibilité' | 'Souscription' | 'Remboursement';
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'tier-1',
    category: 'Montants & Paliers',
    question: 'Comment CREDITPRET-COURTAGE couvre-t-il aussi bien 500 € que 5 000 000 € ?',
    answer:
      "En qualité de courtier en opérations de banque et services de paiement, CREDITPRET-COURTAGE vous met en relation avec les établissements financiers adaptés à votre échelle de projet : sous 10 000 €, l'analyse s'effectue rapidement via Open Banking ; entre 10 000 € et 750 000 €, nous structurons vos projets personnels et immobiliers ; et jusqu'à 5 000 000 €, nos partenaires financent vos opérations patrimoniales ou d'entreprise.",
  },
  {
    id: 'tier-2',
    category: 'Montants & Paliers',
    question: 'À quoi sert le simulateur « selon ma mensualité » ?',
    answer:
      "Plutôt que de deviner combien emprunter, vous indiquez simplement la mensualité maximale qui respecte votre budget (par exemple 180 €/mois ou 4 500 €/mois). CREDITPRET-COURTAGE calcule instantanément le capital maximal finançable sur la durée choisie.",
  },
  {
    id: 'elig-1',
    category: 'Éligibilité',
    question: 'Le test d’éligibilité en 30 secondes impacte-t-il mon dossier bancaire ?',
    answer:
      "Non. Le test calcule votre taux d'effort prévisionnel (selon les règles HCSF pour les particuliers ou la capacité d'autofinancement pour les entreprises) de manière totalement anonyme et sans interrogation de fichier bancaire.",
  },
  {
    id: 'sous-1',
    category: 'Souscription',
    question: 'Comment fonctionne la vérification bancaire Open Banking DSP2 ?',
    answer:
      "Elle s'effectue en lecture seule via votre banque (ou Qonto/Shine pour les professionnels). Cela évite de scanner vos relevés bancaires tout en garantissant une confidentialité totale grâce au chiffrement TLS 256 bits.",
  },
  {
    id: 'remb-1',
    category: 'Remboursement',
    question: 'Puis-je modifier ma date de prélèvement ou rembourser par anticipation ?',
    answer:
      "Oui. Vous pouvez choisir votre jour de prélèvement (1er, 5, 10, 15 ou 28) et effectuer un remboursement anticipé à tout moment selon les conditions prévues dans votre contrat.",
  },
];
