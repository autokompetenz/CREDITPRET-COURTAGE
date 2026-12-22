import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Pause,
  Play,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { LoanCategory, TESTIMONIALS, Testimonial } from '../data/loanData';
import { ScrollReveal, StaggerGrid, StaggerItem } from './MotionPrimitives';
import { useLanguage } from '../i18n/LanguageContext';

type CategoryFilter = 'all' | LoanCategory;
type ViewMode = 'carousel' | 'grid';

const slideVariants = {
  enter: (direction: number) => ({
    x: direction >= 0 ? 48 : -48,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? -48 : 48,
    opacity: 0,
    transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  }),
};

function getInitials(name: string): string {
  return name
    .replace('&', '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export const TestimonialsSection: React.FC = () => {
  const { t } = useLanguage();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('carousel');
  const [pageIndex, setPageIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const categoryFilters: { id: CategoryFilter; label: string; count: number }[] = [
    { id: 'all', label: t.testimonials.filterAll, count: TESTIMONIALS.length },
    {
      id: 'particulier',
      label: t.testimonials.filterParticulier,
      count: TESTIMONIALS.filter((item) => item.category === 'particulier').length,
    },
    {
      id: 'immobilier',
      label: t.testimonials.filterImmobilier,
      count: TESTIMONIALS.filter((item) => item.category === 'immobilier').length,
    },
    {
      id: 'entreprise',
      label: t.testimonials.filterEntreprise,
      count: TESTIMONIALS.filter((item) => item.category === 'entreprise').length,
    },
  ];
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [slidesPerView, setSlidesPerView] = useState<number>(() => {
    if (typeof window === 'undefined') return 3;
    if (window.innerWidth < 768) return 1;
    if (window.innerWidth < 1024) return 2;
    return 3;
  });

  useEffect(() => {
    const updateSlidesPerView = () => {
      if (window.innerWidth < 768) setSlidesPerView(1);
      else if (window.innerWidth < 1024) setSlidesPerView(2);
      else setSlidesPerView(3);
    };
    window.addEventListener('resize', updateSlidesPerView);
    return () => window.removeEventListener('resize', updateSlidesPerView);
  }, []);

  const filteredTestimonials =
    categoryFilter === 'all'
      ? TESTIMONIALS
      : TESTIMONIALS.filter((item) => item.category === categoryFilter);

  const totalPages = Math.max(1, Math.ceil(filteredTestimonials.length / slidesPerView));
  const safePageIndex = Math.min(pageIndex, totalPages - 1);

  useEffect(() => {
    setPageIndex(0);
  }, [categoryFilter, slidesPerView]);

  useEffect(() => {
    if (viewMode !== 'carousel' || !isAutoPlay || isHovered || totalPages <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setDirection(1);
      setPageIndex((prev) => (prev + 1) % totalPages);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [viewMode, isAutoPlay, isHovered, totalPages]);

  const goPrev = () => {
    setDirection(-1);
    setPageIndex((prev) => (prev - 1 + totalPages) % totalPages);
  };

  const goNext = () => {
    setDirection(1);
    setPageIndex((prev) => (prev + 1) % totalPages);
  };

  const currentSlice = filteredTestimonials.slice(
    safePageIndex * slidesPerView,
    safePageIndex * slidesPerView + slidesPerView
  );

  const renderCard = (item: Testimonial) => {
    const initials = getInitials(item.name);
    const showPhoto = Boolean(item.avatar) && !failedImages[item.id];

    return (
      <article className="h-full bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3.5 mb-4">
            <div className="w-12 h-12 rounded-full overflow-hidden bg-[#0B192C] text-[#7FFFD0] flex items-center justify-center shrink-0">
              {showPhoto ? (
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
                <span className="text-sm font-bold tracking-tight">{initials}</span>
              )}
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-base text-[#0E2342] leading-snug truncate">
                {item.name}
              </h3>
              <p className="text-xs text-slate-600 truncate">{item.role}</p>
              <p className="text-xs text-slate-500 mt-0.5">
                {item.city} · {item.date}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 mb-3">
            <p className="text-xs font-medium text-[#008C5A] truncate">
              {item.loanContext}
            </p>
            <div
              className="flex items-center gap-0.5 shrink-0"
              aria-label={`${item.rating} sur 5`}
            >
              {Array.from({ length: item.rating }).map((_, idx) => (
                <Star
                  key={idx}
                  className="w-3.5 h-3.5 text-[#00B67A] fill-[#00B67A]"
                  aria-hidden="true"
                />
              ))}
            </div>
          </div>

          <p className="text-sm text-slate-700 leading-relaxed">« {item.quote} »</p>
        </div>

        <p className="mt-5 pt-4 border-t border-slate-100 text-xs font-medium text-slate-600">
          {item.outcome}
        </p>
      </article>
    );
  };

  return (
    <section
      id="avis"
      aria-labelledby="avis-clients-heading"
      className="py-16 sm:py-24 bg-[#F6F9FC] border-y border-slate-200/70"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <ScrollReveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#009963] mb-2">
                {t.testimonials.kicker} · {TESTIMONIALS.length} {t.testimonials.verifiedCountSuffix}
              </p>
              <h2
                id="avis-clients-heading"
                className="text-3xl sm:text-4xl font-extrabold text-[#0B192C] tracking-tight text-balance"
              >
                {t.testimonials.title}
              </h2>
            </div>

            {/* Clean unboxed rating summary */}
            <div className="flex items-center gap-3 text-sm text-[#0B192C] shrink-0">
              <div className="flex items-center gap-0.5" aria-label="4.9 / 5">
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
                <span className="font-bold tabular-nums">4,9 / 5</span>
                <span className="text-slate-500 ms-1.5 tabular-nums">
                  ({TESTIMONIALS.length})
                </span>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Controls Bar: Category Filter + Carousel / Grid Mode Switcher */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label={t.testimonials.kicker}
            className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 p-1 bg-white border border-slate-200 rounded-xl w-full md:w-auto"
          >
            {categoryFilters.map((tab) => {
              const active = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0B192C] text-white'
                      : 'text-slate-600 hover:text-[#0B192C]'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-xl w-full md:w-auto shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('carousel')}
              className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'carousel'
                  ? 'bg-[#E8FAF3] text-[#0B192C]'
                  : 'text-slate-600 hover:text-[#0B192C]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.testimonials.carouselMode}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#E8FAF3] text-[#0B192C]'
                  : 'text-slate-600 hover:text-[#0B192C]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {t.testimonials.gridMode} ({filteredTestimonials.length})
              </span>
            </button>
          </div>
        </div>

        {/* Carousel Mode */}
        {viewMode === 'carousel' ? (
          <div className="space-y-6">
            <div className="relative overflow-hidden">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={`${categoryFilter}-${slidesPerView}-${safePageIndex}`}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.18}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -50 || info.velocity.x < -300) {
                      goNext();
                    } else if (info.offset.x > 50 || info.velocity.x > 300) {
                      goPrev();
                    }
                  }}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 cursor-grab active:cursor-grabbing"
                >
                  {currentSlice.map((item) => (
                    <div key={item.id} className="h-full">
                      {renderCard(item)}
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Carousel Controls: Prev/Next, Progress Bars, Autoplay & Counter */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label={t.testimonials.prevLabel}
                  className="w-11 h-11 rounded-xl border border-slate-200 bg-white hover:border-[#0B192C] text-[#0B192C] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label={t.testimonials.nextLabel}
                  className="w-11 h-11 rounded-xl border border-slate-200 bg-white hover:border-[#0B192C] text-[#0B192C] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5 rtl:rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsAutoPlay((prev) => !prev)}
                  aria-label={
                    isAutoPlay ? t.testimonials.pauseLabel : t.testimonials.playLabel
                  }
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:border-slate-300 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                >
                  {isAutoPlay ? (
                    <>
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.testimonials.pauseLabel}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.testimonials.playLabel}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Interactive Slide Indicators */}
              <div className="flex items-center gap-2 flex-wrap justify-center">
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const active = idx === safePageIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setDirection(idx >= safePageIndex ? 1 : -1);
                        setPageIndex(idx);
                      }}
                      aria-label={`Afficher le groupe d’avis ${idx + 1} sur ${totalPages}`}
                      aria-current={active ? 'true' : undefined}
                      className={`h-2.5 rounded-full transition-all duration-200 cursor-pointer ${
                        active
                          ? 'w-8 bg-[#00C881]'
                          : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                      }`}
                    />
                  );
                })}
              </div>

              <span className="text-xs font-mono font-semibold text-slate-600 tabular-nums">
                {String(safePageIndex + 1).padStart(2, '0')} /{' '}
                {String(totalPages).padStart(2, '0')}
              </span>
            </div>
          </div>
        ) : (
          /* Full Grid Mode */
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTestimonials.map((item) => (
              <StaggerItem key={item.id} className="h-full">
                {renderCard(item)}
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </div>
    </section>
  );
};
