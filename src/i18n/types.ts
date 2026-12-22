export type LanguageCode =
  | 'fr'
  | 'de'
  | 'it'
  | 'pt'
  | 'es'
  | 'et'
  | 'lt'
  | 'sk'
  | 'sl'
  | 'en'
  | 'he';

export interface LanguageMeta {
  code: LanguageCode;
  shortCode: string;
  countryCode: string;
  nativeName: string;
  frenchName: string;
  intlLocale: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGES: LanguageMeta[] = [
  {
    code: 'fr',
    shortCode: 'FR',
    countryCode: 'FR',
    nativeName: 'Français',
    frenchName: 'Français',
    intlLocale: 'fr-FR',
    dir: 'ltr',
  },
  {
    code: 'de',
    shortCode: 'DE',
    countryCode: 'DE',
    nativeName: 'Deutsch',
    frenchName: 'Allemand',
    intlLocale: 'de-DE',
    dir: 'ltr',
  },
  {
    code: 'it',
    shortCode: 'IT',
    countryCode: 'IT',
    nativeName: 'Italiano',
    frenchName: 'Italien',
    intlLocale: 'it-IT',
    dir: 'ltr',
  },
  {
    code: 'pt',
    shortCode: 'PT',
    countryCode: 'PT',
    nativeName: 'Português',
    frenchName: 'Portugais',
    intlLocale: 'pt-PT',
    dir: 'ltr',
  },
  {
    code: 'es',
    shortCode: 'ES',
    countryCode: 'ES',
    nativeName: 'Español',
    frenchName: 'Espagnol',
    intlLocale: 'es-ES',
    dir: 'ltr',
  },
  {
    code: 'et',
    shortCode: 'ET',
    countryCode: 'EE',
    nativeName: 'Eesti',
    frenchName: 'Estonie',
    intlLocale: 'et-EE',
    dir: 'ltr',
  },
  {
    code: 'lt',
    shortCode: 'LT',
    countryCode: 'LT',
    nativeName: 'Lietuvių',
    frenchName: 'Lituanie',
    intlLocale: 'lt-LT',
    dir: 'ltr',
  },
  {
    code: 'sk',
    shortCode: 'SK',
    countryCode: 'SK',
    nativeName: 'Slovenčina',
    frenchName: 'Slovaquie',
    intlLocale: 'sk-SK',
    dir: 'ltr',
  },
  {
    code: 'sl',
    shortCode: 'SL',
    countryCode: 'SI',
    nativeName: 'Slovenščina',
    frenchName: 'Slovénie',
    intlLocale: 'sl-SI',
    dir: 'ltr',
  },
  {
    code: 'en',
    shortCode: 'IE',
    countryCode: 'IE',
    nativeName: 'English (Ireland)',
    frenchName: 'Irlande',
    intlLocale: 'en-IE',
    dir: 'ltr',
  },
  {
    code: 'he',
    shortCode: 'HE',
    countryCode: 'IL',
    nativeName: 'עברית',
    frenchName: 'Israël',
    intlLocale: 'he-IL',
    dir: 'rtl',
  },
];

export interface Translations {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    simulator: string;
    eligibility: string;
    tiers: string;
    cabinet: string;
    faq: string;
    apply: string;
    openMenu: string;
    closeMenu: string;
    languageLabel: string;
    mainNavLabel: string;
  };
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    verifiedReviews: string;
    upTo5M: string;
    registeredSince: string;
    legalWarning: string;
    imageAlt: string;
    imageFallback: string;
  };
  directory: {
    eligibilityTitle: string;
    eligibilityDesc: string;
    eligibilityAction: string;
    tiersTitle: string;
    tiersDesc: string;
    tiersAction: string;
    cabinetTitle: string;
    cabinetDesc: string;
    cabinetAction: string;
    faqTitle: string;
    faqDesc: string;
    faqAction: string;
  };
  simulator: {
    modeAriaLabel: string;
    byAmount: string;
    byMonthly: string;
    tierLabel: string;
    amountDesired: string;
    durationLabel: string;
    monthlyIdeal: string;
    durationDesired: string;
    maxCapital: string;
    debitDayLabel: string;
    firstDay: string;
    dayPrefix: string;
    installmentLabel: string;
    interestLabel: string;
    totalDueLabel: string;
    taegLabel: string;
    schedulePreview: string;
    andNextInstallments: string;
    requestBtn: string;
    noCommitment: string;
    monthsShort: string;
    yearsShort: string;
    tierNames: Record<'express' | 'perso' | 'immo' | 'corporate', string>;
    tierDelays: Record<'express' | 'perso' | 'immo' | 'corporate', string>;
  };
  catalog: {
    kicker: string;
    title: string;
    subtitle: string;
    filterAriaLabel: string;
    tabAll: string;
    tabParticulier: string;
    tabImmobilier: string;
    tabEntreprise: string;
    specRate: string;
    specDelay: string;
    specAmort: string;
    specGuarantee: string;
    specFramework: string;
    keyPointsTitle: string;
    docsTitle: string;
    examplePrefix: string;
    onLabel: string;
    simulate: string;
    apply: string;
    benchmarkKicker: string;
    benchmarkTitle: string;
    benchmarkSubtitle: string;
    colOperation: string;
    colCapital: string;
    colDuration: string;
    colTaeg: string;
    colMonthly: string;
    colInterest: string;
    colTotal: string;
    colAction: string;
    repaymentKicker: string;
    repaymentTitle: string;
    advantageLabel: string;
    profilesKicker: string;
    profilesTitle: string;
    profilesSubtitle: string;
    keyRatioLabel: string;
    brokerTipLabel: string;
    productNames: Record<string, string>;
    benchmarkLabels: string[];
  };
  process: {
    kicker: string;
    title: string;
    cta: string;
    steps: { title: string; detail: string }[];
  };
  testimonials: {
    kicker: string;
    title: string;
    verifiedCountSuffix: string;
    filterAll: string;
    filterParticulier: string;
    filterImmobilier: string;
    filterEntreprise: string;
    carouselMode: string;
    gridMode: string;
    prevLabel: string;
    nextLabel: string;
    pauseLabel: string;
    playLabel: string;
  };
  eligibility: {
    kicker: string;
    title: string;
    subtitle: string;
    q1Label: string;
    profileParticulier: string;
    profilePatrimoine: string;
    profileEntreprise: string;
    q2Income: string;
    q2Ebe: string;
    chargesLabel: string;
    q3Label: string;
    simulatedProject: string;
    statusFavorable: string;
    statusAdjustment: string;
    statusInsufficient: string;
    headlineFavorable: string;
    headlineAdjustment: string;
    headlineInsufficient: string;
    debtRatioLabel: string;
    maxEstimateLabel: string;
    refThreshold: string;
    applyRecBtn: string;
    submitBtn: string;
    criteriaTitle: string;
    criteriaSubtitle: string;
    lagardeTitle: string;
    lagardeBody: string;
    scrivenerTitle: string;
    scrivenerBody: string;
  };
  tiersPage: {
    kicker: string;
    title: string;
    subtitle: string;
    overlayTag: string;
    overlayText: string;
    examplesTitle: string;
    docsTitle: string;
    guaranteeLabel: string;
    compareTitle: string;
    colTier: string;
    colAmounts: string;
    colDurations: string;
    colRate: string;
    colDelay: string;
    colGuarantee: string;
    toLabel: string;
  };
  cabinetPage: {
    kicker: string;
    p1: string;
    p2: string;
    artL5196: string;
    ledgerTitle: string;
    ledgerDate: string;
    labelName: string;
    labelLegalForm: string;
    labelRcs: string;
    labelEuid: string;
    labelHq: string;
    labelPresident: string;
    labelDates: string;
    labelClosure: string;
    labelActivity: string;
    cards: { title: string; body: string }[];
    logoTitle: string;
    logoDesc: string;
    dlIcon: string;
    dlWithName: string;
  };
  faqPage: {
    kicker: string;
    title: string;
    catAll: string;
    catTiers: string;
    catEligibility: string;
    catSubscription: string;
    catRepayment: string;
    catLaw: string;
    checklistTitle: string;
    partTitle: string;
    proTitle: string;
  };
  application: {
    backHome: string;
    encrypted: string;
    stepOf: string;
    stepLabels: [string, string, string, string];
    confirmTitlePrefix: string;
    confirmTitleSuffix: string;
    confirmBodyHigh: string;
    confirmBodyLow: string;
    refPrefix: string;
    summaryTierPurpose: string;
    summaryMonthly: string;
    summaryFirstDue: string;
    returnHome: string;
    step1Title: string;
    step1Subtitle: string;
    purposeLabel: string;
    amountLabel: string;
    durationLabel: string;
    debitDayLabel: string;
    continueProfile: string;
    step2Title: string;
    step2Subtitle: string;
    applicantStatus: string;
    firstName: string;
    lastName: string;
    companyName: string;
    siren: string;
    email: string;
    phone: string;
    city: string;
    incomeLabel: string;
    ebeLabel: string;
    back: string;
    continueBank: string;
    step3Title: string;
    step3Subtitle: string;
    searchBankPlaceholder: string;
    verifyingPrefix: string;
    syncedPrefix: string;
    syncedSuffix: string;
    docsConfirmHigh: string;
    docsConfirmLow: string;
    continueValidation: string;
    step4TitlePrefix: string;
    step4Ready: string;
    consentLabel: string;
    consentError: string;
    submitFinal: string;
    sidebarTitle: string;
    sidebarMonthly: string;
    sidebarDuration: string;
    sidebarDebitDay: string;
    sidebarTaeg: string;
    sidebarInterest: string;
    sidebarTotal: string;
    sidebarFooter: string;
  };
  footer: {
    warningTitle: string;
    warningBody: string;
    brandDesc: string;
    navTitle: string;
    infoTitle: string;
    legalTitle: string;
    navHome: string;
    navEligibility: string;
    navTiers: string;
    navApply: string;
    navCabinet: string;
    navFaq: string;
    hqLabel: string;
    rights: string;
    rcsFooter: string;
  };
  whatsapp: {
    buttonLabel: string;
    ariaLabel: string;
    message: string;
  };
}
