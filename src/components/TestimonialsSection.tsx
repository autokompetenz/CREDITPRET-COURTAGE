import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { TESTIMONIALS } from '../data/loanData';
import { ScrollReveal, StaggerGrid, StaggerItem } from './MotionPrimitives';

export const TestimonialsSection: React.FC = () => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section id="avis" className="py-20 sm:py-24 bg-[#F6F9FC] border-y border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-xl">
              <p className="text-sm font-semibold text-[#009963] mb-2">
                Retours vérifiés
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B192C] tracking-tight text-balance">
                Particuliers, investisseurs et dirigeants accompagnés partout en France
              </h2>
            </div>

            {/* Clean unboxed rating summary */}
            <div className="flex items-center gap-3 text-sm text-[#0B192C]">
              <div className="flex items-center gap-0.5" aria-label="Note de 4,8 sur 5">
                {[0, 1, 2, 3, 4].map((idx) => (
                  <span
                    key={idx}
                    className="w-6 h-6 bg-[#00B67A] flex items-center justify-center rounded-sm"
                  >
                    <Star className="w-3.5 h-3.5 text-white fill-white" aria-hidden="true" />
                  </span>
                ))}
              </div>
              <div className="leading-tight">
                <span className="font-bold tabular-nums">4,8 / 5</span>
                <span className="text-slate-500 ml-1.5">Avis vérifiés · 500 € à 5 M€</span>
              </div>
            </div>
          </div>
        </ScrollReveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item) => {
            const initials = item.name
              .split(' ')
              .map((n) => n[0])
              .join('');

            return (
              <StaggerItem key={item.id} className="h-full">
                <article
                  className="h-full bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between"
                >
                <div>
                  <div className="flex items-center gap-3.5 mb-4">
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-[#E8FAF3] flex items-center justify-center shrink-0">
                      {!failedImages[item.id] ? (
                        <img
                          src={item.avatar}
                          alt={`Portrait de ${item.name}`}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-sm font-bold text-[#0E2342]">
                          {initials}
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-[#0E2342] leading-snug">
                        {item.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {item.city} · {item.date}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs font-medium text-[#008C5A] mb-3">
                    {item.loanContext}
                  </p>

                  <p className="text-sm text-slate-700 leading-relaxed">
                    « {item.quote} »
                  </p>
                </div>

                <p className="mt-5 pt-4 border-t border-slate-100 text-xs font-medium text-slate-600">
                  {item.outcome}
                </p>
                </article>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
};
