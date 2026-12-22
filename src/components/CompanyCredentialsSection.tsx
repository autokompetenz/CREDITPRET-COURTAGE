import React from 'react';
import { Building2, Download, FileText, Lock, ShieldCheck } from 'lucide-react';
import { ScrollReveal, StaggerGrid, StaggerItem } from './MotionPrimitives';
import { useLanguage } from '../i18n/LanguageContext';

const downloadLogoWithTextPng = () => {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#0B192C';
  ctx.fillRect(0, 0, size, size);

  // Draw geometric mark centered slightly above middle
  const markScale = 19;
  const ox = size / 2 - 18 * markScale;
  const oy = size / 2 - 20 * markScale;

  ctx.fillStyle = '#00C881';
  ctx.beginPath();
  ctx.moveTo(ox + 10 * markScale, oy + 23.5 * markScale);
  ctx.lineTo(ox + 16.5 * markScale, oy + 11.5 * markScale);
  ctx.lineTo(ox + 26 * markScale, oy + 11.5 * markScale);
  ctx.lineTo(ox + 19.5 * markScale, oy + 23.5 * markScale);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(127, 255, 208, 0.45)';
  ctx.beginPath();
  ctx.moveTo(ox + 16.5 * markScale, oy + 11.5 * markScale);
  ctx.lineTo(ox + 21 * markScale, oy + 19.5 * markScale);
  ctx.lineTo(ox + 26 * markScale, oy + 19.5 * markScale);
  ctx.lineTo(ox + 26 * markScale, oy + 11.5 * markScale);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 54px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CREDITPRET-COURTAGE', size / 2, size / 2 + 165);

  ctx.fillStyle = '#7FFFD0';
  ctx.font = '600 30px "DM Sans", system-ui, sans-serif';
  ctx.fillText('Courtier · 500 € à 5 M€', size / 2, size / 2 + 220);

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'creditpret-courtage-logo-avec-nom.png';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, 'image/png');
};

export const CompanyCredentialsSection: React.FC = () => {
  const { t } = useLanguage();
  const cardIcons = [Building2, FileText, Lock];

  return (
    <section
      id="cabinet"
      className="py-12 sm:py-16 bg-white min-h-[calc(100vh-12rem)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Narrative */}
          <ScrollReveal className="lg:col-span-5 space-y-4" yOffset={20}>
            <p className="text-sm font-semibold text-[#009963]">
              {t.cabinetPage.kicker}
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B192C] tracking-tight text-balance">
              CREDITPRET-COURTAGE
            </h1>
            <p className="text-slate-600 text-base leading-relaxed">
              {t.cabinetPage.p1}
            </p>
            <p className="text-slate-600 text-sm leading-relaxed">
              {t.cabinetPage.p2}
            </p>

            <div className="pt-2 flex items-start gap-2.5 text-xs font-medium text-slate-600">
              <ShieldCheck className="w-4 h-4 text-[#009963] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{t.cabinetPage.artL5196}</span>
            </div>
          </ScrollReveal>

          {/* Right Official Kbis Ledger */}
          <ScrollReveal delay={0.08} yOffset={24} className="lg:col-span-7 bg-[#F7F9FB] rounded-2xl border border-slate-200 p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-200">
              <h2 className="text-base font-bold text-[#0B192C]">
                {t.cabinetPage.ledgerTitle}
              </h2>
              <span className="text-xs text-slate-500">
                {t.cabinetPage.ledgerDate}
              </span>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 pt-5 text-sm">
              <div>
                <dt className="text-xs text-slate-500">{t.cabinetPage.labelName}</dt>
                <dd className="font-semibold text-[#0B192C] mt-0.5">
                  CREDITPRET-COURTAGE
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{t.cabinetPage.labelLegalForm}</dt>
                <dd className="font-semibold text-[#0B192C] mt-0.5 tabular-nums">
                  SASU · 1 000,00 €
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{t.cabinetPage.labelRcs}</dt>
                <dd className="font-mono text-xs sm:text-sm font-semibold text-[#0B192C] mt-0.5 tabular-nums" dir="ltr">
                  850 981 929 R.C.S. Arras · 2019B00693
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{t.cabinetPage.labelEuid}</dt>
                <dd className="font-mono text-xs sm:text-sm font-semibold text-[#0B192C] mt-0.5" dir="ltr">
                  FR6201.850981929
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{t.cabinetPage.labelHq}</dt>
                <dd className="font-semibold text-[#0B192C] mt-0.5">
                  221 Résidence les Jardins Nobled, 62490 Vitry-en-Artois (France)
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{t.cabinetPage.labelPresident}</dt>
                <dd className="font-semibold text-[#0B192C] mt-0.5">
                  Christian MONIEZ
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{t.cabinetPage.labelDates}</dt>
                <dd className="font-semibold text-[#0B192C] mt-0.5 tabular-nums" dir="ltr">
                  22/05/2019 · 20/05/2019 · 21/05/2118
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{t.cabinetPage.labelClosure}</dt>
                <dd className="font-semibold text-[#0B192C] mt-0.5">
                  31/12
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-slate-500">{t.cabinetPage.labelActivity}</dt>
                <dd className="font-semibold text-[#0B192C] mt-0.5">
                  {t.footer.brandDesc}
                </dd>
              </div>
            </dl>
          </ScrollReveal>
        </div>

        {/* Mission, Scope & Ethics */}
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-200">
          {t.cabinetPage.cards.map((card, idx) => {
            const Icon = cardIcons[idx] ?? ShieldCheck;
            return (
              <StaggerItem key={card.title} className="h-full">
                <div className="h-full rounded-2xl border border-slate-200 p-6 space-y-2.5">
                  <Icon className="w-5 h-5 text-[#009963]" aria-hidden="true" />
                  <h3 className="text-base font-bold text-[#0B192C]">
                    {card.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {card.body}
                  </p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>

        {/* Official PNG Logo Download for WhatsApp Profile */}
        <ScrollReveal>
          <div className="rounded-2xl border border-slate-200 bg-[#F7F9FB] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <img
                src="/logo-creditpret-courtage.png"
                alt="CREDITPRET-COURTAGE PNG logo"
                referrerPolicy="no-referrer"
                className="w-20 h-20 rounded-full border-2 border-[#00C881] shrink-0 object-cover bg-[#0B192C]"
              />
              <div>
                <h2 className="text-lg font-bold text-[#0B192C]">
                  {t.cabinetPage.logoTitle}
                </h2>
                <p className="text-sm text-slate-600 mt-1 max-w-xl">
                  {t.cabinetPage.logoDesc}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              <a
                href="/logo-creditpret-courtage.png"
                download="logo-creditpret-courtage-whatsapp.png"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#00C881] hover:bg-[#00B67A] text-[#0B192C] font-bold text-xs sm:text-sm transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.cabinetPage.dlIcon}</span>
              </a>
              <button
                type="button"
                onClick={downloadLogoWithTextPng}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:border-[#0B192C] text-[#0B192C] font-semibold text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.cabinetPage.dlWithName}</span>
              </button>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};
