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
  eligibleProfiles: string;
  useCases: string[];
  requiredDocs: string[];
  guaranteeType: string;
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
    eligibleProfiles: 'Particuliers majeurs résidant en France, salariés, fonctionnaires, retraités ou indépendants.',
    useCases: [
      'Dépense imprévue ou régularisation de trésorerie',
      'Réparation automobile ou équipement du foyer',
      'Étalement d’une facture ou avance de frais',
    ],
    requiredDocs: [
      'Pièce d’identité en cours de validité',
      'Connexion bancaire Open Banking DSP2 (lecture seule)',
      'RIB nominatif du compte courant français',
    ],
    guaranteeType: 'Sans caution ni hypothèque',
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
    documentationNote: 'Open Banking + justificatifs simplifiés',
    eligibleProfiles: 'Particuliers, professions libérales et dirigeants souhaitant financer un bien ou des travaux.',
    useCases: [
      'Achat de véhicule neuf, hybride, électrique ou utilitaire',
      'Travaux de rénovation énergétique ou extension',
      'Regroupement de crédits à la consommation',
    ],
    requiredDocs: [
      'Pièce d’identité + justificatif de domicile (< 3 mois)',
      '3 derniers bulletins de salaire ou 2 derniers bilans',
      'Dernier avis d’imposition et relevés bancaires',
    ],
    guaranteeType: 'Sans garantie réelle',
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
    documentationNote: 'Montage bancaire multi-établissements & suivi patrimonial',
    eligibleProfiles: 'Particuliers acquéreurs, investisseurs locatifs, SCI familiales et marchands de biens.',
    useCases: [
      'Acquisition résidence principale ou secondaire',
      'Investissement locatif nu, meublé (LMNP) ou en SCI',
      'Financement de gros travaux ou soulte patrimoniale',
    ],
    requiredDocs: [
      'Compromis de vente ou devis détaillés',
      'Justificatifs de revenus et épargne résiduelle',
      'Tableaux d’amortissement des prêts en cours',
    ],
    guaranteeType: 'Caution mutuelle ou sûreté réelle immobilière',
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
    eligibleProfiles: 'PME, ETI, holdings, foncières, sociétés industrielles et porteurs de grands projets.',
    useCases: [
      'Acquisition de locaux commerciaux, entrepôts ou foncier',
      'Financement d’outillage industriel et lignes de production',
      'Opération de croissance externe, LBO ou refinancement BFR',
    ],
    requiredDocs: [
      'Extrait Kbis (< 3 mois) et statuts à jour',
      '3 dernières liasses fiscales + situation intermédiaire',
      'Prévisionnel d’exploitation et note d’opération',
    ],
    guaranteeType: 'Nantissement, hypothèque ou co-garantie publique (type Bpifrance)',
  },
];

export const BROKERAGE_PROCESS_STEPS = [
  {
    step: '01.',
    title: 'Simulation & cadrage budgétaire',
    detail:
      'Vous définissez le montant (de 500 € à 5 000 000 €) ou votre mensualité cible et vérifiez votre taux d’effort en 30 secondes.',
  },
  {
    step: '02.',
    title: 'Constitution & audit du dossier',
    detail:
      'CREDITPRET-COURTAGE collecte vos données financières (Open Banking DSP2 ou pièces comptables) et vérifie la complétude avant présentation.',
  },
  {
    step: '03.',
    title: 'Mise en concurrence des partenaires',
    detail:
      'Nous sollicitons simultanément nos établissements financiers partenaires pour obtenir les meilleures conditions de taux, durée et garanties.',
  },
  {
    step: '04.',
    title: 'Offre finale & déblocage des fonds',
    detail:
      'Après étude des offres et respect des délais légaux (rétractation ou réflexion), les fonds sont versés directement par l’établissement prêteur.',
  },
];

export const BANKING_CRITERIA = [
  {
    title: 'Taux d’effort (HCSF / DSCR)',
    summary:
      'Pour les particuliers, la norme prudentielle fixe le taux d’endettement à 35 % maximum des revenus nets. Pour les entreprises, les banques analysent le ratio de couverture du service de la dette (EBE / annuités).',
  },
  {
    title: 'Reste à vivre',
    summary:
      'Au-delà du pourcentage d’endettement, les établissements évaluent la somme disponible chaque mois après paiement de toutes les charges et mensualités pour couvrir les dépenses courantes du foyer.',
  },
  {
    title: 'Stabilité des revenus & bilans',
    summary:
      'Ancienneté professionnelle (CDI confirmé, fonction publique, pension) ou 2 à 3 exercices comptables rentables pour les dirigeants et sociétés sollicitant jusqu’à 5 000 000 €.',
  },
  {
    title: 'Comportement bancaire (3 mois)',
    summary:
      'Absence de rejets de prélèvements, de découverts non autorisés répétés et bonne tenue des comptes observés via les relevés ou la connexion Open Banking.',
  },
  {
    title: 'Apport personnel & épargne',
    summary:
      'Sur les montants immobiliers ou professionnels élevés, un apport couvrant a minima les frais de dossier et de notaire renforce nettement l’acceptation et optimise le taux obtenu.',
  },
  {
    title: 'Absence d’inscription FICP / FCC',
    summary:
      'Tout dossier présenté aux établissements prêteurs suppose l’absence de fichage actif aux incidents de remboursement des crédits (FICP) ou d’interdiction bancaire (FCC).',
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

export function calculateCapitalFromMonthlyBudget(
  targetMonthlyPayment: number,
  durationMonths: number
): { capital: number; simulation: LoanSimulation } {
  let estimatedRate = 0.049;
  for (let iter = 0; iter < 3; iter++) {
    const r = estimatedRate / 12;
    const rawCap = targetMonthlyPayment * ((1 - Math.pow(1 + r, -durationMonths)) / r);
    const tier = getTierForAmount(Math.min(MAX_LOAN_AMOUNT, Math.max(MIN_LOAN_AMOUNT, rawCap)));
    estimatedRate = tier.nominalRate;
  }

  const r = estimatedRate / 12;
  const rawCapital = targetMonthlyPayment * ((1 - Math.pow(1 + r, -durationMonths)) / r);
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
  role: string;
  city: string;
  category: 'particulier' | 'immobilier' | 'entreprise';
  rating: number;
  avatar?: string;
  loanContext: string;
  date: string;
  quote: string;
  outcome: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'camille',
    name: 'Camille Laurent',
    role: 'Architecte d’intérieur',
    city: 'Lyon',
    category: 'particulier',
    rating: 5,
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
    role: 'Directeur général, Atelier Mercier SAS',
    city: 'Nantes',
    category: 'entreprise',
    rating: 5,
    avatar: '/src/assets/images/finfrog_avatar_thomas_1797270726185.jpg',
    loanContext: '1 250 000 € sur 10 ans · Croissance industrielle PME',
    date: 'Il y a 1 semaine',
    quote:
      "Nous avions besoin de financer deux lignes de production et un bâtiment logistique. Le test d'éligibilité initial puis la constitution du dossier jusqu'à 1,25 M€ nous ont évité des semaines d'allers-retours bancaires.",
    outcome: 'Comité d’engagement validé en 48h avec pool de deux banques.',
  },
  {
    id: 'sarah',
    name: 'Sarah Benali',
    role: 'Cadre de santé',
    city: 'Bordeaux',
    category: 'immobilier',
    rating: 5,
    avatar: '/src/assets/images/finfrog_avatar_sarah_1797270726994.jpg',
    loanContext: '340 000 € sur 15 ans · Résidence principale',
    date: 'Il y a 2 semaines',
    quote:
      "J'ai comparé plusieurs durées pour respecter mon seuil de 35 % d'endettement avant de déposer mon dossier. Pouvoir ajuster mon jour de prélèvement au 5 du mois directement en ligne est très rassurant.",
    outcome: 'TAEG fixe transparent et exonération d’IRA négociée.',
  },
  {
    id: 'julien',
    name: 'Julien Lefèvre',
    role: 'Technicien de maintenance',
    city: 'Arras',
    category: 'particulier',
    rating: 5,
    loanContext: '2 400 € sur 12 mois · Trésorerie Express',
    date: 'Il y a 5 jours',
    quote:
      "Suite à une panne moteur imprévue, j'avais besoin de 2 400 € rapidement sans passer par un découvert bancaire coûteux. La vérification via ma banque a pris moins de deux minutes.",
    outcome: 'Virement reçu le lendemain matin, mensualité calée le 10 du mois.',
  },
  {
    id: 'helene',
    name: 'Hélène & Marc Deschamps',
    role: 'Gérants de SCI familiale',
    city: 'Lille',
    category: 'immobilier',
    rating: 5,
    loanContext: '680 000 € sur 20 ans · Immeuble de rapport & LMNP',
    date: 'Il y a 10 jours',
    quote:
      "Notre banque historique bloquait à cause de la prise en compte partielle des loyers. CREDITPRET-COURTAGE a structuré le montage en SCI avec 12 mois de différé travaux pour sécuriser le cash-flow.",
    outcome: 'Financement accordé à 100 % hors frais de notaire en 72h.',
  },
  {
    id: 'karim',
    name: 'Karim Haddad',
    role: 'Dirigeant, Logistique Nord-Pas-de-Calais',
    city: 'Valenciennes',
    category: 'entreprise',
    rating: 5,
    loanContext: '4 200 000 € sur 15 ans · Entrepôt & flotte utilitaire',
    date: 'Il y a 2 semaines',
    quote:
      "Pour une opération de 4,2 M€ mêlant murs d'entrepôt et véhicules électriques, nous cherchions un montage sans caution personnelle excessive. Le dossier complet présenté en comité a emporté l'adhésion immédiate.",
    outcome: 'Co-financement structuré avec contre-garantie et taux fixe sur 15 ans.',
  },
  {
    id: 'claire',
    name: 'Claire Vasseur',
    role: 'Professeure des écoles',
    city: 'Rennes',
    category: 'particulier',
    rating: 5,
    loanContext: '28 500 € sur 48 mois · Véhicule hybride rechargeable',
    date: 'Il y a 3 semaines',
    quote:
      "Le concessionnaire proposait une LOA à plus de 8 % de coût effectif. En simulant mon crédit auto ici, j'ai obtenu un prêt classique à taux fixe bien inférieur tout en restant immédiatement propriétaire.",
    outcome: 'Économie de plus de 3 100 € sur la durée totale du financement.',
  },
  {
    id: 'antoine',
    name: 'Antoine Morel',
    role: 'Chirurgien-dentiste libéral',
    city: 'Toulouse',
    category: 'entreprise',
    rating: 5,
    loanContext: '320 000 € sur 7 ans · Équipement cabinet & BFR',
    date: 'Il y a 3 semaines',
    quote:
      "En profession libérale, les banques demandent souvent des liasses difficiles à interpréter. L'équipe a valorisé ma situation intermédiaire et structuré l'achat du plateau technique en un seul dossier.",
    outcome: 'Accord de principe en 48h et déblocage sur factures matériel.',
  },
  {
    id: 'sophie',
    name: 'Sophie & Benoît Garnier',
    role: 'Propriétaires occupants',
    city: 'Strasbourg',
    category: 'particulier',
    rating: 5,
    loanContext: '52 000 € sur 84 mois · Rénovation énergétique & PAC',
    date: 'Il y a 1 mois',
    quote:
      "Nous avons refait l'isolation complète et installé une pompe à chaleur sans renégocier notre prêt immobilier à 1,4 %. L'enveloppe travaux nous a permis de passer de l'étiquette E à B.",
    outcome: 'Déblocage progressif calé sur les appels de fonds des artisans RGE.',
  },
  {
    id: 'mehdi',
    name: 'Mehdi Mansouri',
    role: 'Responsable achats',
    city: 'Marseille',
    category: 'particulier',
    rating: 4,
    loanContext: '48 000 € sur 96 mois · Regroupement de 4 crédits',
    date: 'Il y a 1 mois',
    quote:
      "Entre deux crédits auto, un renouvelable et des travaux, nos mensualités atteignaient 1 280 €/mois. Le regroupement les a ramenées à une seule échéance de 602 € le 5 du mois.",
    outcome: 'Taux d’endettement ramené à 29 % avec une trésorerie de sécurité.',
  },
  {
    id: 'delphine',
    name: 'Delphine Chevalier',
    role: 'Notaire associée & investisseuse',
    city: 'Paris',
    category: 'immobilier',
    rating: 5,
    loanContext: '950 000 € sur 12 ans · Prêt relais & acquisition patrimoniale',
    date: 'Il y a 1 mois',
    quote:
      "Nous devions signer notre nouvel appartement avant la vente définitive du précédent. Le montage relais + prêt amortissable négocié a évité toute vente précipitée et préservé notre prix de cession.",
    outcome: 'Offre émise dans les temps pour la signature authentique.',
  },
  {
    id: 'laurent',
    name: 'Laurent & Élodie Perrin',
    role: 'Fondateurs, Perrin Agro-Industrie',
    city: 'Dijon',
    category: 'entreprise',
    rating: 5,
    loanContext: '2 800 000 € sur 12 ans · Acquisition de société & BFR',
    date: 'Il y a 2 mois',
    quote:
      "Pour le rachat d'un concurrent régional, la rapidité d'exécution face au cédant était décisive. La note d'opération et le tableau de couverture de dette préparés par le cabinet ont convaincu dès le premier rendez-vous.",
    outcome: 'Bouclage financier complet de 2,8 M€ avant la date limite du protocole.',
  },
];

export interface FaqItem {
  id: string;
  category: 'Montants & Paliers' | 'Éligibilité' | 'Souscription' | 'Remboursement' | 'Courtage & Loi';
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
    id: 'tier-3',
    category: 'Montants & Paliers',
    question: 'Quels types de projets professionnels peuvent être financés jusqu’à 5 000 000 € ?',
    answer:
      "Nous accompagnons les PME, ETI, professions libérales, SCI et holdings pour l'achat de locaux commerciaux ou entrepôts, le renouvellement d'outils industriels, l'acquisition de fonds de commerce, les opérations de croissance externe et le financement du besoin en fonds de roulement (BFR).",
  },
  {
    id: 'elig-1',
    category: 'Éligibilité',
    question: 'Le test d’éligibilité en 30 secondes impacte-t-il mon dossier bancaire ?',
    answer:
      "Non. Le test calcule votre taux d'effort prévisionnel (selon les règles HCSF à 35 % pour les particuliers ou la capacité d'autofinancement pour les entreprises) de manière totalement locale et sans interrogation de fichier bancaire.",
  },
  {
    id: 'elig-2',
    category: 'Éligibilité',
    question: 'Puis-je obtenir un financement si je suis inscrit(e) au FICP ou en CDD ?',
    answer:
      "Une inscription active au FICP empêche généralement l'octroi d'un nouveau crédit auprès des établissements bancaires partenaires. En revanche, les salariés en CDD, intérimaires, indépendants et dirigeants sont éligibles dès lors que la continuité des revenus sur la durée du prêt est démontrée.",
  },
  {
    id: 'sous-1',
    category: 'Souscription',
    question: 'Comment fonctionne la vérification bancaire Open Banking DSP2 ?',
    answer:
      "Elle s'effectue en lecture seule via votre banque (ou Qonto pour les comptes professionnels). Cela évite de scanner vos relevés bancaires pour les petits montants tout en garantissant une confidentialité totale grâce au chiffrement TLS 256 bits.",
  },
  {
    id: 'sous-2',
    category: 'Souscription',
    question: 'Quels sont les délais légaux de rétractation ou de réflexion ?',
    answer:
      "Pour les crédits à la consommation (Loi Lagarde), vous bénéficiez d'un délai légal de rétractation de 14 jours calendaires après signature de l'offre. Pour un crédit immobilier (Loi Scrivener), un délai légal de réflexion de 10 jours francs s'applique avant toute acceptation définitive.",
  },
  {
    id: 'remb-1',
    category: 'Remboursement',
    question: 'Puis-je modifier ma date de prélèvement ou rembourser par anticipation ?',
    answer:
      "Oui. Vous pouvez choisir votre jour de prélèvement (1er, 5, 10, 15 ou 28) et effectuer un remboursement anticipé à tout moment. Pour les crédits à la consommation inférieurs à 10 000 €, aucune indemnité de remboursement anticipé n'est facturée.",
  },
  {
    id: 'remb-2',
    category: 'Remboursement',
    question: 'Quelle est la différence entre taux nominal (débiteur) et TAEG fixe ?',
    answer:
      "Le taux débiteur sert uniquement à calculer les intérêts sur le capital restant dû. Le TAEG (Taux Annuel Effectif Global) inclut en plus les éventuels frais de dossier ou commissions obligatoires afin de vous permettre de comparer objectivement deux offres de crédit.",
  },
  {
    id: 'loi-1',
    category: 'Courtage & Loi',
    question: 'Dois-je verser des frais avant l’obtention de mon prêt ?',
    answer:
      "Jamais. Conformément à l'article L.519-6 du Code monétaire et financier : « Aucun versement, de quelque nature que ce soit, ne peut être exigé d'un particulier, avant l'obtention d'un ou plusieurs prêts d'argent. »",
  },
  {
    id: 'loi-2',
    category: 'Courtage & Loi',
    question: 'CREDITPRET-COURTAGE propose-t-il des contrats d’assurance ou de retraite ?',
    answer:
      "Non. Conformément à son objet social immatriculé au RCS d'Arras (850 981 929), CREDITPRET-COURTAGE exerce exclusivement l'activité de courtier en opérations de banque et services de paiement et activités connexes de services financiers, hors assurances et caisses de retraite.",
  },
  {
    id: 'loi-3',
    category: 'Courtage & Loi',
    question: 'Quelles sont les références officielles d’immatriculation de CREDITPRET-COURTAGE ?',
    answer:
      "CREDITPRET-COURTAGE est une SAS à associé unique au capital de 1 000,00 €, immatriculée au Greffe du Tribunal de Commerce d'Arras sous le numéro 850 981 929 R.C.S. Arras (EUID : FR6201.850981929), domiciliée au 221 Résidence les Jardins Nobled à Vitry-en-Artois et présidée par Christian MONIEZ.",
  },
];

export type LoanCategory = 'particulier' | 'immobilier' | 'entreprise';

export interface LoanProductDetail {
  id: string;
  name: string;
  category: LoanCategory;
  categoryLabel: string;
  amountRange: string;
  sampleAmount: number;
  sampleDuration: number;
  durationRange: string;
  rateRange: string;
  delay: string;
  amortizationMode: string;
  guarantee: string;
  legalFramework: string;
  summary: string;
  targetAudience: string;
  keyPoints: string[];
  requiredDocuments: string[];
}

export const LOAN_PRODUCTS: LoanProductDetail[] = [
  {
    id: 'micro-tresorerie',
    name: 'Micro-crédit & Avance de trésorerie',
    category: 'particulier',
    categoryLabel: 'Particulier · Trésorerie rapide',
    amountRange: '500 € – 3 000 €',
    sampleAmount: 1500,
    sampleDuration: 6,
    durationRange: '3 à 12 mois',
    rateRange: 'TAEG dès 6,90 %',
    delay: 'Accord sous 24h ouvrées',
    amortizationMode: 'Amortissable à mensualités fixes',
    guarantee: 'Aucune caution ni hypothèque',
    legalFramework: 'Crédit à la consommation (Loi Lagarde)',
    summary:
      'Solution courte durée conçue pour absorber une dépense imprévue, éviter les agios d’un découvert bancaire répété ou lisser un décalage ponctuel de trésorerie.',
    targetAudience: 'Salariés, fonctionnaires, retraités et indépendants résidant en France.',
    keyPoints: [
      'Analyse automatisée via connexion Open Banking DSP2 en lecture seule',
      'Zéro justificatif d’utilisation des fonds exigé après déblocage',
      'Remboursement anticipé total ou partiel sans aucune pénalité',
    ],
    requiredDocuments: [
      'Pièce d’identité valide (CNI ou passeport)',
      'Connexion sécurisée au compte bancaire courant',
      'RIB français au nom de l’emprunteur',
    ],
  },
  {
    id: 'pret-personnel',
    name: 'Prêt personnel non affecté',
    category: 'particulier',
    categoryLabel: 'Particulier · Projets libres',
    amountRange: '3 000 € – 50 000 €',
    sampleAmount: 15000,
    sampleDuration: 36,
    durationRange: '12 à 84 mois',
    rateRange: 'TAEG dès 4,95 %',
    delay: 'Réponse de principe immédiate',
    amortizationMode: 'Amortissable à taux fixe',
    guarantee: 'Sans garantie réelle',
    legalFramework: 'Code de la consommation (art. L.312-1 et s.)',
    summary:
      'Financement polyvalent utilisable librement sans fournir de facture d’achat : équipement du logement, mariage, études, frais médicaux ou constitution de trésorerie personnelle.',
    targetAudience: 'Ménages disposant de revenus stables (CDI, titulaire, libéral, retraite).',
    keyPoints: [
      'Utilisation 100 % libre du capital versé en une seule fois sur votre compte',
      'Mensualité constante connue dès l’origine, sans variation de taux',
      'Choix du jour de prélèvement mensuel (1er, 5, 10, 15 ou 28)',
    ],
    requiredDocuments: [
      'Justificatif d’identité et justificatif de domicile de moins de 3 mois',
      '3 derniers bulletins de salaire ou dernier avis d’imposition',
      '3 derniers relevés de compte bancaire',
    ],
  },
  {
    id: 'credit-auto-mobilite',
    name: 'Crédit auto, moto & mobilité verte',
    category: 'particulier',
    categoryLabel: 'Particulier · Mobilité',
    amountRange: '5 000 € – 75 000 €',
    sampleAmount: 25000,
    sampleDuration: 48,
    durationRange: '12 à 84 mois',
    rateRange: 'TAEG dès 4,40 %',
    delay: 'Accord sous 24h à 48h',
    amortizationMode: 'Amortissable classique ou avec apport',
    guarantee: 'Sans nantissement de véhicule exigé en général',
    legalFramework: 'Crédit affecté ou prêt personnel auto',
    summary:
      'Acquisition d’un véhicule neuf, d’occasion récente, hybride, 100 % électrique ou utilitaire léger auprès d’un concessionnaire ou d’un particulier.',
    targetAudience: 'Particuliers et professionnels libéraux renouvelant leur véhicule.',
    keyPoints: [
      'Financement possible jusqu’à 100 % du prix d’achat, sans apport obligatoire',
      'En crédit affecté, le prêt est automatiquement lié à la livraison du véhicule',
      'Conditions bonifiées sur les motorisations électriques et hybrides rechargeables',
    ],
    requiredDocuments: [
      'Bon de commande, facture proforma ou carte grise (occasion)',
      'Justificatifs de revenus des 3 derniers mois',
      'Pièce d’identité et RIB nominatif',
    ],
  },
  {
    id: 'pret-travaux-energie',
    name: 'Prêt travaux & rénovation énergétique',
    category: 'particulier',
    categoryLabel: 'Particulier · Habitat',
    amountRange: '5 000 € – 75 000 €',
    sampleAmount: 35000,
    sampleDuration: 60,
    durationRange: '12 à 120 mois',
    rateRange: 'TAEG dès 4,20 %',
    delay: 'Réponse sous 48h',
    amortizationMode: 'Amortissable à échéances fixes',
    guarantee: 'Sans hypothèque',
    legalFramework: 'Loi Lagarde (jusqu’à 75 000 €)',
    summary:
      'Rénovation intérieure, isolation thermique, pompe à chaleur, panneaux photovoltaïques, extension, toiture ou aménagement extérieur sans toucher à votre crédit immobilier initial.',
    targetAudience: 'Propriétaires occupants, copropriétaires et bailleurs.',
    keyPoints: [
      'Cumulable avec les aides publiques à la rénovation (MaPrimeRénov’, CEE)',
      'Possibilité de déblocage progressif sur présentation de devis d’artisans RGE',
      'Permet de valoriser le DPE et la valeur patrimoniale du bien sans frais de notaire',
    ],
    requiredDocuments: [
      'Devis détaillés ou factures des entreprises du bâtiment',
      'Titre de propriété ou dernier avis de taxe foncière',
      'Dernier avis d’imposition et relevés bancaires',
    ],
  },
  {
    id: 'rachat-credits',
    name: 'Regroupement & rachat de crédits',
    category: 'particulier',
    categoryLabel: 'Particulier · Restructuration',
    amountRange: '10 000 € – 250 000 €',
    sampleAmount: 45000,
    sampleDuration: 84,
    durationRange: '24 à 180 mois',
    rateRange: 'TAEG dès 4,80 %',
    delay: 'Étude complète sous 48h à 72h',
    amortizationMode: 'Mensualité unique lissée',
    guarantee: 'Sans garantie (conso) ou hypothécaire (> 60 % immo)',
    legalFramework: 'Conso ou Immobilier selon la part immobilière rachetée',
    summary:
      'Fusion de plusieurs crédits à la consommation, découverts bancaires ou prêts immobiliers en une mensualité unique réduite et adaptée à votre reste à vivre actuel.',
    targetAudience: 'Foyers souhaitant abaisser leur taux d’endettement sous les 35 %.',
    keyPoints: [
      'Réduction possible de la charge mensuelle globale jusqu’à 40 % par allongement',
      'Une seule date de prélèvement et un interlocuteur bancaire unique',
      'Possibilité d’intégrer une enveloppe de trésorerie complémentaire',
    ],
    requiredDocuments: [
      'Tableaux d’amortissement et décomptes de remboursement des prêts en cours',
      '3 derniers relevés de tous les comptes bancaires du foyer',
      'Justificatifs de revenus et de logement',
    ],
  },
  {
    id: 'immo-residence-principale',
    name: 'Prêt immobilier résidence principale',
    category: 'immobilier',
    categoryLabel: 'Immobilier · Acquisition',
    amountRange: '75 000 € – 1 500 000 €',
    sampleAmount: 250000,
    sampleDuration: 240,
    durationRange: '120 à 300 mois (10 à 25 ans)',
    rateRange: 'Taux nominal dès 3,35 %',
    delay: 'Accord de principe sous 48h',
    amortizationMode: 'Amortissable à taux fixe ou à paliers',
    guarantee: 'Caution mutuelle (Crédit Logement / SACCEF) ou hypothèque',
    legalFramework: 'Crédit immobilier (Loi Scrivener · 10 jours de réflexion)',
    summary:
      'Financement de l’achat dans l’ancien, le neuf (VEFA), la construction (CCMI) ou le rachat de soulte, avec négociation globale des taux, frais de dossier et exonération d’IRA.',
    targetAudience: 'Primo-accédants, secundo-accédants et acquéreurs de résidence principale.',
    keyPoints: [
      'Mise en concurrence multi-banques et optimisation de l’enveloppe globale',
      'Négociation de la modularité des échéances et de la suppression des IRA',
      'Vérification de la conformité HCSF (taux d’effort ≤ 35 %, durée ≤ 25 ans)',
    ],
    requiredDocuments: [
      'Compromis de vente ou contrat de réservation VEFA signé',
      '2 derniers avis d’imposition et 3 derniers bulletins de salaire',
      'Relevés d’épargne justifiant l’apport personnel disponible',
    ],
  },
  {
    id: 'immo-locatif-sci',
    name: 'Investissement locatif, LMNP & SCI',
    category: 'immobilier',
    categoryLabel: 'Immobilier · Patrimoine',
    amountRange: '75 000 € – 2 500 000 €',
    sampleAmount: 450000,
    sampleDuration: 240,
    durationRange: '120 à 300 mois',
    rateRange: 'Taux nominal dès 3,55 %',
    delay: 'Étude dédiée sous 72h',
    amortizationMode: 'Amortissable avec différé travaux possible',
    guarantee: 'Hypothèque, PPD ou caution société',
    legalFramework: 'Prêt immobilier patrimonial ou financement personne morale (SCI)',
    summary:
      'Acquisition d’appartements, immeubles de rapport, locaux mixtes ou parts en nom propre, LMNP ou via SCI à l’IR / l’IS avec prise en compte des loyers futurs.',
    targetAudience: 'Investisseurs particuliers, SCI familiales, holdings patrimoniales.',
    keyPoints: [
      'Intégration des revenus locatifs pondérés (70 % à 80 %) dans le calcul bancaire',
      'Option de différé partiel ou total pendant la phase de travaux de réhabilitation',
      'Structuration adaptée à la détention via SCI (associés personnes physiques ou morales)',
    ],
    requiredDocuments: [
      'Estimation locative par agence ou baux en cours sur l’immeuble',
      'Statuts de la SCI, Kbis et bilans le cas échéant',
      'Patrimoine immobilier existant et encours de dettes détaillés',
    ],
  },
  {
    id: 'pret-relais-in-fine',
    name: 'Prêt relais & Crédit in fine patrimonial',
    category: 'immobilier',
    categoryLabel: 'Immobilier · Montage avancé',
    amountRange: '100 000 € – 3 000 000 €',
    sampleAmount: 600000,
    sampleDuration: 120,
    durationRange: '12 à 24 mois (relais) · 60 à 180 mois (in fine)',
    rateRange: 'Taux nominal dès 3,75 %',
    delay: 'Montage sous 72h ouvrées',
    amortizationMode: 'Intérêts seuls ou franchise totale jusqu’à cession',
    guarantee: 'Nantissement de placements ou hypothèque de premier rang',
    legalFramework: 'Crédit immobilier ou crédit adossé à nantissement',
    summary:
      'Avance sur la vente d’un bien immobilier (60 % à 70 % de la valeur nette estimée) ou prêt in fine optimisant la fiscalité foncière en adossant un portefeuille d’actifs.',
    targetAudience: 'Propriétaires en transition d’achat-revente et contribuables fortement fiscalisés.',
    keyPoints: [
      'Permet d’acheter le nouveau bien sans attendre la signature définitive de la vente',
      'En formule in fine, seuls les intérêts sont réglés mensuellement pendant la durée du prêt',
      'Remboursement du capital en une fois à l’échéance ou lors de la cession',
    ],
    requiredDocuments: [
      '2 avis de valeur immobilière ou mandat de vente signé (pour relais)',
      'Relevés de valeurs mobilières / placements nantis (pour in fine)',
      'Justificatifs patrimoniaux et fiscaux complets',
    ],
  },
  {
    id: 'credit-pro-bfr-materiel',
    name: 'Crédit professionnel, matériel & BFR',
    category: 'entreprise',
    categoryLabel: 'Entreprise · Exploitation',
    amountRange: '15 000 € – 1 000 000 €',
    sampleAmount: 180000,
    sampleDuration: 60,
    durationRange: '12 à 84 mois',
    rateRange: 'Taux nominal dès 3,90 %',
    delay: 'Réponse sous 48h à 72h',
    amortizationMode: 'Amortissable professionnel ou crédit-bail',
    guarantee: 'Nantissement matériel / fonds ou contre-garantie Bpifrance',
    legalFramework: 'Financement professionnel (Code monétaire et financier)',
    summary:
      'Financement d’équipements productifs, flottes utilitaires, aménagements de points de vente, reprise de fonds de commerce ou renforcement du besoin en fonds de roulement.',
    targetAudience: 'Artisans, commerçants, professions libérales, TPE et PME.',
    keyPoints: [
      'Analyse fondée sur l’EBE, la CAF (Capacité d’Autofinancement) et le prévisionnel',
      'Limitation possible de la caution personnelle du dirigeant via contre-garantie publique',
      'Échéances calées sur la saisonnalité de votre chiffre d’affaires',
    ],
    requiredDocuments: [
      'Extrait Kbis de moins de 3 mois et statuts de la société',
      '2 à 3 dernières liasses fiscales et situation comptable intermédiaire',
      'Devis d’investissement ou plan de trésorerie à 12 mois',
    ],
  },
  {
    id: 'grand-projet-corporate',
    name: 'Financement corporate, murs & croissance (jusqu’à 5 M€)',
    category: 'entreprise',
    categoryLabel: 'Entreprise · Grands Projets',
    amountRange: '500 000 € – 5 000 000 €',
    sampleAmount: 2500000,
    sampleDuration: 120,
    durationRange: '36 à 240 mois',
    rateRange: 'Taux nominal dès 3,85 %',
    delay: 'Comité d’engagement sous 72h',
    amortizationMode: 'Dette senior amortissable, tranches ou club deal bancaire',
    guarantee: 'Hypothèque, nantissement de titres ou co-financement bancaire',
    legalFramework: 'Financement structuré B2B & immobilier d’entreprise',
    summary:
      'Structuration d’opérations d’envergure jusqu’à 5 000 000 € : acquisition d’entrepôts, usines ou bureaux, lignes industrielles lourdes, opérations de LBO, croissance externe ou refinancement de dette.',
    targetAudience: 'PME établies, ETI, groupes familiaux, foncières et holdings de reprise.',
    keyPoints: [
      'Montage en pool bancaire ou co-financement multi-établissements au-delà de 1,5 M€',
      'Structuration sur mesure (tranche amortissable + tranche in fine / différé)',
      'Accompagnement complet jusqu’au comité de crédit et au tirage des fonds',
    ],
    requiredDocuments: [
      '3 derniers bilans certifiés (liasses + annexes) et organigramme juridique',
      'Mémorandum d’opération, business plan 5 ans et tableau de DSCR',
      'Promesse de vente, protocole d’acquisition ou expertise immobilière',
    ],
  },
];

export interface RepaymentStructureInfo {
  step: string;
  title: string;
  audience: string;
  mechanism: string;
  benefit: string;
}

export const REPAYMENT_STRUCTURES: RepaymentStructureInfo[] = [
  {
    step: '01.',
    title: 'Amortissable à échéances constantes',
    audience: 'Particuliers, Immobilier & PME (500 € – 5 M€)',
    mechanism:
      'Chaque mensualité rembourse une part croissante de capital et une part décroissante d’intérêts calculés sur le capital restant dû.',
    benefit:
      'Visibilité totale du budget du premier au dernier mois sans mauvaise surprise sur le coût total.',
  },
  {
    step: '02.',
    title: 'Amortissable avec différé (partiel ou total)',
    audience: 'Travaux, VEFA, Lancement d’activité & Capex industriel',
    mechanism:
      'Pendant 3 à 24 mois, vous ne réglez que les intérêts (différé partiel) ou reportez capital et intérêts jusqu’à la mise en service ou perception des loyers.',
    benefit:
      'Préserve votre trésorerie pendant la phase de construction, d’installation ou de montée en charge.',
  },
  {
    step: '03.',
    title: 'Prêt in fine & prêt relais',
    audience: 'Patrimonial, SCI & Transition immobilière (100 k€ – 3 M€)',
    mechanism:
      'Vous payez uniquement les intérêts durant toute la durée du crédit, et soldez l’intégralité du capital en une fois à l’échéance prévue.',
    benefit:
      'Optimise l’effort mensuel et la déductibilité des intérêts fonciers lorsque le capital est garanti par un actif.',
  },
  {
    step: '04.',
    title: 'Montage à paliers & co-financement bancaire',
    audience: 'Opérations complexes & Grands Projets (750 k€ – 5 M€)',
    mechanism:
      'Combine plusieurs lignes de prêt (durées différentes, prêt principal + crédit vendeur ou subvention) ou plusieurs banques en pool pour atteindre jusqu’à 5 000 000 €.',
    benefit:
      'Lisse l’endettement global et répartit le risque pour obtenir un accord même sur des montants élevés.',
  },
];

export interface BorrowerProfileChecklist {
  profile: string;
  scope: string;
  keyRatio: string;
  docs: string[];
  brokerTip: string;
}

export const BORROWER_PROFILES_CHECKLIST: BorrowerProfileChecklist[] = [
  {
    profile: 'Salarié & Fonctionnaire',
    scope: '500 € à 750 000 €',
    keyRatio: 'Taux d’effort ≤ 35 % des revenus nets',
    docs: [
      '3 derniers bulletins de salaire + contrat de travail (si récent)',
      '2 derniers avis d’imposition et 3 relevés bancaires récents',
      'Justificatif de domicile et justificatif d’apport le cas échéant',
    ],
    brokerTip:
      'Privilégiez des relevés sans incident ni découvert non autorisé sur les 90 derniers jours avant le dépôt.',
  },
  {
    profile: 'Indépendant & Profession libérale',
    scope: '500 € à 1 500 000 €',
    keyRatio: 'Moyenne des 2 à 3 derniers BNC / BIC retenue',
    docs: [
      '2 ou 3 dernières déclarations 2035 / liasses fiscales complètes',
      'Attestation d’inscription URSSAF / Ordre professionnel / SIRENE',
      'Relevés bancaires professionnels et personnels des 3 derniers mois',
    ],
    brokerTip:
      'Joindre une situation comptable intermédiaire récente permet de valoriser une hausse d’activité de l’année en cours.',
  },
  {
    profile: 'Investisseur & SCI familiale',
    scope: '75 000 € à 3 000 000 €',
    keyRatio: 'Loyers futurs intégrés à 70–80 % dans le calcul',
    docs: [
      'Statuts de la SCI, extrait Kbis et pièces d’identité des associés',
      'État patrimonial détaillé (biens détenus, valeurs, crédits restants)',
      'Compromis de vente, devis travaux et 2 estimations locatives',
    ],
    brokerTip:
      'Présenter un dossier patrimonial consolidé avec épargne de précaution accélère l’accord sur les dossiers multi-lots.',
  },
  {
    profile: 'PME, ETI & Holding (jusqu’à 5 M€)',
    scope: '150 000 € à 5 000 000 €',
    keyRatio: 'DSCR ≥ 1,20x (EBE couvrant largement les annuités)',
    docs: [
      '3 derniers bilans & comptes de résultat détaillés + liasse fiscale',
      'Prévisionnel d’activité à 3–5 ans et plan de financement complet',
      'Kbis, répartition du capital et note de présentation du projet',
    ],
    brokerTip:
      'Pour les montants supérieurs à 1 M€, la structuration préalable en note de synthèse réduit les délais de comité.',
  },
];

export const BENCHMARK_SCENARIOS: { amount: number; durationMonths: number; label: string }[] = [
  { amount: 1500, durationMonths: 6, label: 'Trésorerie rapide' },
  { amount: 5000, durationMonths: 12, label: 'Dépense ou équipement' },
  { amount: 15000, durationMonths: 36, label: 'Prêt personnel / Auto' },
  { amount: 50000, durationMonths: 60, label: 'Travaux ou véhicule neuf' },
  { amount: 250000, durationMonths: 180, label: 'Immobilier résidentiel' },
  { amount: 750000, durationMonths: 240, label: 'Immeuble ou patrimoine' },
  { amount: 1500000, durationMonths: 120, label: 'Investissement PME / Locaux' },
  { amount: 5000000, durationMonths: 180, label: 'Opération corporate / Foncière' },
];

