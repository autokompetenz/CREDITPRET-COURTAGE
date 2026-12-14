import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS, FaqItem } from '../data/loanData';

type CategoryFilter = 'Toutes' | FaqItem['category'];

const CATEGORIES: CategoryFilter[] = [
  'Toutes',
  'Montants & Paliers',
  'Éligibilité',
  'Souscription',
  'Remboursement',
];

export const FaqSection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('Toutes');
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  const visibleItems =
    selectedCategory === 'Toutes'
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === selectedCategory);

  return (
    <section id="faq" className="py-12 sm:py-16 bg-white min-h-[calc(100vh-12rem)]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-sm font-semibold text-[#009963] mb-2">
            Questions fréquentes
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B192C] tracking-tight text-balance">
            Tout savoir sur les financements CREDITPRET-COURTAGE jusqu’à 5 000 000 €
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Filtrer les questions fréquentes"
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
                className={`px-4 py-2 text-sm font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0B192C] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                }`}
              >
                {category}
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
                  className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                >
                  <div>
                    <span className="block text-xs text-slate-500 mb-1">
                      {item.category}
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
                {isOpen && (
                  <div className="pb-5 pr-8 text-sm sm:text-base text-slate-600 leading-relaxed">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
