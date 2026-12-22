import React, { useState } from 'react';
import { ChevronDown, FolderCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FAQ_ITEMS, FaqItem } from '../data/loanData';
import { ScrollReveal } from './MotionPrimitives';
import { useLanguage } from '../i18n/LanguageContext';

type CategoryFilter = 'Toutes' | FaqItem['category'];

const CATEGORIES: CategoryFilter[] = [
  'Toutes',
  'Montants & Paliers',
  'Éligibilité',
  'Souscription',
  'Remboursement',
  'Courtage & Loi',
];

export const FaqSection: React.FC = () => {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('Toutes');
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  const categoryLabels: Record<CategoryFilter, string> = {
    Toutes: t.faqPage.catAll,
    'Montants & Paliers': t.faqPage.catTiers,
    Éligibilité: t.faqPage.catEligibility,
    Souscription: t.faqPage.catSubscription,
    Remboursement: t.faqPage.catRepayment,
    'Courtage & Loi': t.faqPage.catLaw,
  };

  const visibleItems =
    selectedCategory === 'Toutes'
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === selectedCategory);

  return (
    <section id="faq" className="py-12 sm:py-16 bg-white min-h-[calc(100vh-12rem)]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div>
          <ScrollReveal yOffset={18}>
            <div className="text-center max-w-2xl mx-auto mb-10">
              <p className="text-sm font-semibold text-[#009963] mb-2">
                {t.faqPage.kicker}
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B192C] tracking-tight text-balance">
                {t.faqPage.title}
              </h1>
            </div>
          </ScrollReveal>

          <div
            role="tablist"
            aria-label={t.faqPage.kicker}
            className="flex flex-wrap items-center justify-center gap-2 mb-8"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(category);
                    const firstMatch =
                      category === 'Toutes'
                        ? FAQ_ITEMS[0]
                        : FAQ_ITEMS.find((i) => i.category === category);
                    if (firstMatch) setOpenId(firstMatch.id);
                  }}
                  className={`min-h-[40px] px-4 py-2 text-xs sm:text-sm font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0B192C] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                  }`}
                >
                  {categoryLabels[category]}
                </button>
              );
            })}
          </div>

          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {visibleItems.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? '' : item.id)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-start cursor-pointer group"
                  >
                    <div>
                      <span className="block text-xs text-slate-500 mb-1">
                        {categoryLabels[item.category]}
                      </span>
                      <span className="text-base sm:text-lg font-semibold text-[#0B192C] group-hover:text-[#008C5A] transition-colors">
                        {item.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#0B192C]' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="pb-5 pr-4 sm:pr-8 text-sm sm:text-base text-slate-600 leading-relaxed"
                      >
                        {item.answer}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        {/* Document Preparation Checklist */}
        <ScrollReveal>
          <div className="rounded-2xl border border-slate-200 bg-[#F7F9FB] p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2.5">
            <FolderCheck className="w-5 h-5 text-[#009963]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#0B192C]">
              {t.faqPage.checklistTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-600">
            <div>
              <h3 className="font-bold text-[#0B192C] mb-2">
                {t.faqPage.partTitle}
              </h3>
              <ul className="space-y-1.5">
                <li>· Pièce d’identité française ou européenne en cours de validité</li>
                <li>· Justificatif de domicile de moins de 3 mois</li>
                <li>· 3 derniers bulletins de salaire et dernier avis d’imposition</li>
                <li>· 3 derniers relevés de comptes bancaires (ou connexion Open Banking)</li>
                <li>· Compromis de vente ou devis de travaux (si projet affecté)</li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-[#0B192C] mb-2">
                {t.faqPage.proTitle}
              </h3>
              <ul className="space-y-1.5">
                <li>· Extrait Kbis de moins de 3 mois et statuts signés</li>
                <li>· 3 derniers bilans et comptes de résultat (liasses fiscales)</li>
                <li>· Situation comptable intermédiaire et prévisionnel de trésorerie</li>
                <li>· Note descriptive de l’opération (acquisition, matériel, BFR)</li>
                <li>· Pièce d’identité des dirigeants et associés majoritaires</li>
              </ul>
            </div>
          </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};
