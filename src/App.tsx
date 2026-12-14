import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, ShieldCheck, Star } from 'lucide-react';
import {
  DebitDay,
  FinancingTier,
  LoanApplicationRecord,
  calculateLoanOffer,
  getTierForAmount,
} from './data/loanData';
import { AppRoute, Header } from './components/Header';
import { LoanSimulator } from './components/LoanSimulator';
import { EligibilitySection } from './components/EligibilitySection';
import { TiersSection } from './components/TiersSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { CompanyCredentialsSection } from './components/CompanyCredentialsSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { FullPageApplication } from './components/FullPageApplication';

const STORAGE_KEY = 'creditpret_courtage_loans_v1';

const VALID_ROUTES: AppRoute[] = [
  '/',
  '/eligibilite',
  '/paliers',
  '/cabinet',
  '/faq',
  '/demande',
];

function getInitialRoute(): AppRoute {
  const path = window.location.pathname as AppRoute;
  return VALID_ROUTES.includes(path) ? path : '/';
}

const PAGE_LINKS: {
  route: AppRoute;
  title: string;
  description: string;
  action: string;
}[] = [
  {
    route: '/eligibilite',
    title: 'Test d’éligibilité 30s',
    description:
      'Calculez votre taux d’effort et votre enveloppe maximale jusqu’à 5 000 000 €.',
    action: 'Faire le test',
  },
  {
    route: '/paliers',
    title: 'Paliers 500 € – 5 M€',
    description:
      'Découvrez les conditions pour particuliers, immobilier et entreprises.',
    action: 'Voir les paliers',
  },
  {
    route: '/cabinet',
    title: 'Le cabinet & Kbis',
    description:
      'RCS Arras 850 981 929, présidence Christian MONIEZ et contrôle Infogreffe.',
    action: 'Consulter la fiche',
  },
  {
    route: '/faq',
    title: 'Questions fréquentes',
    description:
      'Délais, Open Banking, remboursement anticipé et cadre légal L.519-6.',
    action: 'Lire la FAQ',
  },
];

export default function App() {
  const [route, setRoute] = useState<AppRoute>(getInitialRoute);
  const [amount, setAmount] = useState<number>(3000);
  const [durationMonths, setDurationMonths] = useState<number>(12);
  const [debitDay, setDebitDay] = useState<DebitDay>(5);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const [loans, setLoans] = useState<LoanApplicationRecord[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as LoanApplicationRecord[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(loans));
    } catch {
      // Ignore storage quota errors
    }
  }, [loans]);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(getInitialRoute());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (nextRoute: AppRoute) => {
    if (window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const simulation = calculateLoanOffer(amount, durationMonths, debitDay);
  const activeTier = getTierForAmount(amount);

  const handleStartApplication = (customAmount?: number, customDuration?: number) => {
    if (typeof customAmount === 'number') setAmount(customAmount);
    if (typeof customDuration === 'number') setDurationMonths(customDuration);
    navigate('/demande');
  };

  const handleSelectTierAndSimulate = (tier: FinancingTier) => {
    setAmount(tier.defaultAmount);
    setDurationMonths(tier.defaultDuration);
    navigate('/');
  };

  const handleSelectTierAndApply = (tier: FinancingTier) => {
    setAmount(tier.defaultAmount);
    setDurationMonths(tier.defaultDuration);
    navigate('/demande');
  };

  const handleApplyRecommendation = (recAmount: number, recDuration: number) => {
    setAmount(recAmount);
    const tier = getTierForAmount(recAmount);
    setDurationMonths(
      tier.durationsMonths.includes(recDuration)
        ? recDuration
        : tier.defaultDuration
    );
    navigate('/');
  };

  const handleCompleteApplication = (record: LoanApplicationRecord) => {
    setLoans((prev) => [record, ...prev]);
  };

  if (route === '/demande') {
    return (
      <FullPageApplication
        initialAmount={amount}
        initialDuration={durationMonths}
        initialDebitDay={debitDay}
        onCancel={() => navigate('/')}
        onCompleteApplication={handleCompleteApplication}
      />
    );
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-white text-[#0B192C]">
      <Header currentRoute={route} onNavigate={navigate} />

      <main className="flex-1">
        {route === '/' && (
          <>
            {/* Home Page: Hero + Dual-Mode Simulator */}
            <section
              id="simulateur"
              className="relative pt-10 pb-16 sm:pt-14 sm:pb-20 overflow-hidden bg-gradient-to-b from-[#F4FBF8] via-white to-white"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                  {/* Left Hero Narrative */}
                  <div className="lg:col-span-6 space-y-6 pt-2">
                    <p className="text-sm font-medium text-slate-600">
                      Courtier en opérations de banque · RCS Arras 850 981 929 · De 500 € à 5 000 000 €
                    </p>

                    <h1 className="text-[clamp(2.25rem,4vw,3.55rem)] font-extrabold text-[#0B192C] leading-[1.08] tracking-tight text-balance">
                      Votre courtier en financement, de 500 € à 5 millions d’euros.
                    </h1>

                    <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                      CREDITPRET-COURTAGE met en relation particuliers, investisseurs et
                      dirigeants avec les meilleurs établissements financiers partenaires.
                      Simulez selon le montant ou votre mensualité idéale en toute
                      transparence.
                    </p>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-700 pt-1">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Star
                          className="w-4 h-4 text-[#00B67A] fill-[#00B67A]"
                          aria-hidden="true"
                        />
                        <span className="font-bold text-[#0B192C] tabular-nums">
                          4,8 / 5
                        </span>
                        <span>Avis vérifiés</span>
                      </span>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-[#009963]" aria-hidden="true" />
                        <span>Jusqu’à 5 000 000 €</span>
                      </span>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck
                          className="w-4 h-4 text-[#009963]"
                          aria-hidden="true"
                        />
                        <span>SAS immatriculée depuis 2019</span>
                      </span>
                    </div>

                    {/* Editorial Hero Visual */}
                    <div className="pt-2">
                      <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[16/10] max-w-xl">
                        {!heroImgFailed ? (
                          <img
                            src="/src/assets/images/finfrog_hero_lifestyle_1797270727091.jpg"
                            alt="Cliente CREDITPRET-COURTAGE consultant sa simulation de financement en ligne"
                            referrerPolicy="no-referrer"
                            onError={() => setHeroImgFailed(true)}
                            className="w-full h-full object-cover object-center"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#E8FAF3] to-slate-100 p-6">
                            <p className="text-sm font-semibold text-[#0B192C]">
                              Votre financement personnel ou professionnel géré en ligne
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Focal Anchor: Dual-Mode Simulator */}
                  <div className="lg:col-span-6">
                    <LoanSimulator
                      amount={amount}
                      durationMonths={durationMonths}
                      debitDay={debitDay}
                      simulation={simulation}
                      onAmountChange={setAmount}
                      onDurationChange={setDurationMonths}
                      onDebitDayChange={setDebitDay}
                      onStartApplication={handleStartApplication}
                    />
                  </div>
                </div>

                <p className="mt-10 text-xs sm:text-sm text-center text-slate-600 font-medium">
                  Un crédit vous engage et doit être remboursé. Vérifiez vos capacités de
                  remboursement avant de vous engager.
                </p>
              </div>
            </section>

            {/* Quick Navigation Directory to Dedicated Pages */}
            <section className="py-12 bg-white border-t border-slate-200/70">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {PAGE_LINKS.map((item) => (
                    <a
                      key={item.route}
                      href={item.route}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(item.route);
                      }}
                      className="group rounded-2xl border border-slate-200 bg-[#F8FAFC] hover:bg-white hover:border-[#00C881] p-6 flex flex-col justify-between transition-colors"
                    >
                      <div>
                        <h2 className="text-base font-bold text-[#0B192C]">
                          {item.title}
                        </h2>
                        <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                      <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#008C5A] group-hover:text-[#0B192C] transition-colors">
                        <span>{item.action}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </section>

            <TestimonialsSection />
          </>
        )}

        {route === '/eligibilite' && (
          <EligibilitySection
            currentAmount={amount}
            currentDuration={durationMonths}
            onApplyRecommendation={handleApplyRecommendation}
            onStartApplication={handleStartApplication}
          />
        )}

        {route === '/paliers' && (
          <TiersSection
            activeTierId={activeTier.id}
            onSelectTierAndSimulate={handleSelectTierAndSimulate}
            onSelectTierAndApply={handleSelectTierAndApply}
          />
        )}

        {route === '/cabinet' && <CompanyCredentialsSection />}

        {route === '/faq' && <FaqSection />}
      </main>

      <Footer onNavigate={navigate} />
    </div>
  );
}
