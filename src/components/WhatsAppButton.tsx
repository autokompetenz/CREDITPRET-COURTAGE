import React from 'react';
import { motion } from 'motion/react';
import { useLanguage } from '../i18n/LanguageContext';

const WHATSAPP_NUMBER = '33757753357';

export function getWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const WHATSAPP_URL = getWhatsAppUrl(
  'Bonjour CREDITPRET-COURTAGE, je souhaite obtenir des informations pour une demande de financement.'
);

export const WhatsAppIcon: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6',
}) => (
  <svg
    viewBox="0 0 32 32"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M16 3C8.82 3 3 8.82 3 16c0 2.31.61 4.56 1.76 6.55L3 29l6.63-1.74A12.94 12.94 0 0 0 16 29c7.18 0 13-5.82 13-13S23.18 3 16 3zm0 23.62c-2.02 0-4-.54-5.73-1.56l-.41-.24-3.93 1.03 1.05-3.83-.27-.43A10.62 10.62 0 1 1 26.62 16c0 5.86-4.76 10.62-10.62 10.62zm5.82-7.95c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.18.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.89-1.78-2.21-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66 0 1.57 1.14 3.09 1.3 3.3.16.21 2.25 3.43 5.45 4.81.76.33 1.35.53 1.81.67.76.24 1.45.21 2 .13.61-.09 1.89-.77 2.15-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37z" />
  </svg>
);

export const WhatsAppButton: React.FC = () => {
  const { t } = useLanguage();
  const href = getWhatsAppUrl(t.whatsapp.message);

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.whatsapp.ariaLabel}
      initial={{ opacity: 0, scale: 0.9, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -2, scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 h-14 w-14 sm:w-auto sm:h-12 sm:px-5 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-[#0B192C] font-bold text-sm shadow-lg shadow-[#0B192C]/20 flex items-center justify-center gap-2.5 transition-colors whitespace-nowrap"
    >
      <WhatsAppIcon className="w-6 h-6 shrink-0" />
      <span className="hidden sm:inline">{t.whatsapp.buttonLabel}</span>
    </motion.a>
  );
};
