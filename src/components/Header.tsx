import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ScrollProgressBar } from './MotionPrimitives';

export type AppRoute =
  | '/'
  | '/eligibilite'
  | '/paliers'
  | '/cabinet'
  | '/faq'
  | '/demande';

interface HeaderProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export const ElanMark: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="36" height="36" rx="10" fill="#0B192C" />
    <path d="M10 23.5L16.5 11.5H26L19.5 23.5H10Z" fill="#00C881" />
    <path
      d="M16.5 11.5L21 19.5H26L26 11.5H16.5Z"
      fill="#7FFFD0"
      fillOpacity="0.45"
    />
  </svg>
);

const NAV_ITEMS: { route: AppRoute; label: string }[] = [
  { route: '/', label: 'Simulateur' },
  { route: '/eligibilite', label: 'Éligibilité' },
  { route: '/paliers', label: 'Paliers 5 M€' },
  { route: '/cabinet', label: 'Le cabinet' },
  { route: '/faq', label: 'FAQ' },
];

export const Header: React.FC<HeaderProps> = ({ currentRoute, onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    route: AppRoute
  ) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="flex items-center gap-2 sm:gap-2.5 text-sm sm:text-lg font-extrabold tracking-tight text-[#0B192C] whitespace-nowrap shrink-0"
        >
          <ElanMark className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
          <span>CREDITPRET-COURTAGE</span>
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="Navigation principale"
          className="hidden lg:flex items-center gap-6 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = currentRoute === item.route;
            return (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => handleLinkClick(e, item.route)}
                aria-current={isActive ? 'page' : undefined}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 underline-offset-8 decoration-2 ${
                  isActive
                    ? 'text-[#0B192C] font-semibold underline decoration-[#00C881]'
                    : 'text-slate-600 hover:text-[#0B192C] hover:underline decoration-[#00C881]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate('/demande');
            }}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-[#0B192C] bg-[#00C881] hover:bg-[#00B67A] rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Faire une demande
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl text-[#0B192C] hover:bg-slate-100 transition-colors"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-1.5"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = currentRoute === item.route;
              return (
                <a
                  key={item.route}
                  href={item.route}
                  onClick={(e) => handleLinkClick(e, item.route)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-[44px] flex items-center px-3 py-2.5 rounded-lg text-sm font-medium ${
                    isActive
                      ? 'bg-[#E8FAF3] text-[#0B192C] font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('/demande');
                }}
                className="w-full min-h-[46px] px-5 py-3 text-sm font-semibold text-[#0B192C] bg-[#00C881] hover:bg-[#00B67A] rounded-xl transition-colors"
              >
                Faire une demande
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <ScrollProgressBar />
    </header>
  );
};
