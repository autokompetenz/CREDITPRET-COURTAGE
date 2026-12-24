import crypto from 'node:crypto';
import nodemailer from 'nodemailer';

const MIN_LOAN_AMOUNT = 500;
const MAX_LOAN_AMOUNT = 5_000_000;
const DEBIT_DAYS = [1, 5, 10, 15, 28];
const ALL_ALLOWED_DURATIONS = [3, 6, 12, 24, 36, 48, 60, 84, 120, 180, 240, 300];
const ALLOWED_LANGS = new Set(['fr', 'de', 'it', 'pt', 'es', 'et', 'lt', 'sk', 'sl', 'en', 'he']);
const ALLOWED_APPLICANT_TYPES = new Set(['particulier', 'entreprise', 'patrimoine']);
const EMAIL_RE = /^[^\s@<>\\,;"']+@[^\s@<>\\,;"']+\.[^\s@<>\\,;"']{2,}$/;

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

const INTL_LOCALE_MAP = {
  fr: 'fr-FR',
  de: 'de-DE',
  it: 'it-IT',
  pt: 'pt-PT',
  es: 'es-ES',
  et: 'et-EE',
  lt: 'lt-LT',
  sk: 'sk-SK',
  sl: 'sl-SI',
  en: 'en-IE',
  he: 'he-IL',
};

const WHATSAPP_URL = 'https://wa.me/33757753357';
const WHATSAPP_DISPLAY = '+33 7 57 75 33 57';

function escapeHtml(raw) {
  return String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHeaderNewlines(raw) {
  return String(raw).replace(/[\r\n\0]+/g, ' ').trim();
}

function cleanString(value, maxLen) {
  if (typeof value !== 'string') return '';
  return stripHeaderNewlines(value).slice(0, maxLen);
}

function getTierForAmount(amount) {
  if (amount <= 10_000) return { label: 'Trésorerie Express', nominalRate: 0.068 };
  if (amount <= 75_000) return { label: 'Projet & Mobilité', nominalRate: 0.049 };
  if (amount <= 750_000) return { label: 'Immobilier & Patrimoine', nominalRate: 0.0365 };
  return { label: 'Grands Projets & Entreprises', nominalRate: 0.0395 };
}

function calculateLoanOffer(rawAmount, durationMonths, debitDay, referenceDate = new Date()) {
  const amount = Math.min(MAX_LOAN_AMOUNT, Math.max(MIN_LOAN_AMOUNT, Math.round(rawAmount)));
  const tier = getTierForAmount(amount);
  const monthlyRate = tier.nominalRate / 12;
  const rawMonthly = (amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -durationMonths));
  const monthlyPayment = Math.round(rawMonthly * 100) / 100;

  let remaining = amount;
  let total = 0;
  const startOffset = referenceDate.getDate() > debitDay ? 2 : 1;
  let firstDueLabel = '-';

  for (let i = 0; i < durationMonths; i++) {
    const targetDate = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth() + startOffset + i,
      debitDay
    );
    const interest = Math.round(remaining * monthlyRate * 100) / 100;
    const isLast = i === durationMonths - 1;
    const principal = isLast
      ? Math.round(remaining * 100) / 100
      : Math.round((monthlyPayment - interest) * 100) / 100;
    const paymentAmount = isLast
      ? Math.round((principal + interest) * 100) / 100
      : monthlyPayment;
    remaining = Math.max(0, remaining - principal);
    total += paymentAmount;

    if (i === 0) {
      const dayStr = targetDate.getDate() === 1 ? '1er' : String(targetDate.getDate());
      firstDueLabel = `${dayStr} ${MONTH_NAMES_FR[targetDate.getMonth()]} ${targetDate.getFullYear()}`;
    }
  }

  const totalDue = Math.round(total * 100) / 100;
  const taeg = Math.round((Math.pow(1 + monthlyRate, 12) - 1) * 10000) / 100;
  return { amount, durationMonths, debitDay, tier, monthlyPayment, totalDue, taeg, firstDueLabel };
}

function formatMoney(value, lang, decimals = 2) {
  const locale = INTL_LOCALE_MAP[lang] ?? 'fr-FR';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

function formatPct(value, lang) {
  const locale = INTL_LOCALE_MAP[lang] ?? 'fr-FR';
  return `${new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)} %`;
}

const CLIENT_EMAIL_COPY = {
  fr: {
    subject: (ref) => `CREDITPRET-COURTAGE — Votre demande ${ref} a bien été approuvée`,
    badge: 'Demande approuvée',
    title: 'Votre demande de financement a bien été approuvée',
    greeting: (name) => `Bonjour ${name},`,
    intro: 'Nous avons le plaisir de vous confirmer que votre demande de financement déposée auprès de CREDITPRET-COURTAGE a bien été enregistrée et approuvée.',
    refLabel: 'Référence du dossier',
    amountLabel: 'Montant approuvé',
    durationLabel: 'Durée',
    monthsUnit: 'mois',
    monthlyLabel: 'Mensualité estimée',
    taegLabel: 'TAEG fixe',
    totalDueLabel: 'Montant total dû',
    debitDayLabel: 'Jour de prélèvement',
    firstDueLabel: 'Première échéance indicative',
    purposeLabel: 'Objet du projet',
    bankLabel: 'Établissement bancaire',
    nextStepTitle: 'Prochaine étape',
    nextStepBody: 'Un conseiller dédié prendra contact avec vous très prochainement afin de finaliser la mise à disposition des fonds et répondre à vos questions.',
    legalNote: 'Conformément à l’article L.519-6 du Code monétaire et financier, aucun versement de quelque nature que ce soit ne peut être exigé avant l’obtention des fonds.',
    whatsappCta: 'Contacter un conseiller sur WhatsApp',
    closing: 'Cordialement,',
    team: 'L’équipe CREDITPRET-COURTAGE',
    dir: 'ltr',
  },
  de: {
    subject: (ref) => `CREDITPRET-COURTAGE — Ihr Antrag ${ref} wurde genehmigt`,
    badge: 'Antrag genehmigt',
    title: 'Ihr Finanzierungsantrag wurde erfolgreich genehmigt',
    greeting: (name) => `Guten Tag ${name},`,
    intro: 'wir freuen uns, Ihnen bestätigen zu können, dass Ihr Finanzierungsantrag bei CREDITPRET-COURTAGE eingegangen ist und genehmigt wurde.',
    refLabel: 'Aktenzeichen',
    amountLabel: 'Genehmigter Betrag',
    durationLabel: 'Laufzeit',
    monthsUnit: 'Monate',
    monthlyLabel: 'Geschätzte Monatsrate',
    taegLabel: 'Fester effektiver Jahreszins',
    totalDueLabel: 'Gesamtbetrag',
    debitDayLabel: 'Abbuchungstag',
    firstDueLabel: 'Erste voraussichtliche Rate',
    purposeLabel: 'Verwendungszweck',
    bankLabel: 'Bankverbindung',
    nextStepTitle: 'Nächster Schritt',
    nextStepBody: 'Ein persönlicher Berater wird sich in Kürze mit Ihnen in Verbindung setzen, um die Auszahlung abzuschließen.',
    legalNote: 'Vor der Auszahlung der Mittel darf keinerlei Vorauszahlung verlangt werden (Art. L.519-6 CMF).',
    whatsappCta: 'Berater über WhatsApp kontaktieren',
    closing: 'Mit freundlichen Grüßen,',
    team: 'Ihr Team von CREDITPRET-COURTAGE',
    dir: 'ltr',
  },
  it: {
    subject: (ref) => `CREDITPRET-COURTAGE — La sua richiesta ${ref} è stata approvata`,
    badge: 'Richiesta approvata',
    title: 'La sua richiesta di finanziamento è stata approvata',
    greeting: (name) => `Gentile ${name},`,
    intro: 'siamo lieti di confermarle che la sua richiesta di finanziamento presso CREDITPRET-COURTAGE è stata regolarmente ricevuta e approvata.',
    refLabel: 'Riferimento pratica',
    amountLabel: 'Importo approvato',
    durationLabel: 'Durata',
    monthsUnit: 'mesi',
    monthlyLabel: 'Rata mensile stimata',
    taegLabel: 'TAEG fisso',
    totalDueLabel: 'Importo totale dovuto',
    debitDayLabel: 'Giorno di addebito',
    firstDueLabel: 'Prima scadenza indicativa',
    purposeLabel: 'Finalità del progetto',
    bankLabel: 'Istituto bancario',
    nextStepTitle: 'Prossimo passo',
    nextStepBody: 'Un consulente dedicato la contatterà a breve per finalizzare l’erogazione dei fondi.',
    legalNote: 'Nessun pagamento anticipato può essere richiesto prima dell’erogazione effettiva dei fondi (art. L.519-6 CMF).',
    whatsappCta: 'Contatta un consulente su WhatsApp',
    closing: 'Cordiali saluti,',
    team: 'Il team CREDITPRET-COURTAGE',
    dir: 'ltr',
  },
  pt: {
    subject: (ref) => `CREDITPRET-COURTAGE — O seu pedido ${ref} foi aprovado`,
    badge: 'Pedido aprovado',
    title: 'O seu pedido de financiamento foi aprovado',
    greeting: (name) => `Olá ${name},`,
    intro: 'temos o prazer de confirmar que o seu pedido de financiamento submetido à CREDITPRET-COURTAGE foi recebido e aprovado.',
    refLabel: 'Referência do processo',
    amountLabel: 'Montante aprovado',
    durationLabel: 'Prazo',
    monthsUnit: 'meses',
    monthlyLabel: 'Prestação mensal estimada',
    taegLabel: 'TAEG fixa',
    totalDueLabel: 'Montante total devido',
    debitDayLabel: 'Dia de débito',
    firstDueLabel: 'Primeira prestação indicativa',
    purposeLabel: 'Finalidade',
    bankLabel: 'Banco',
    nextStepTitle: 'Próximo passo',
    nextStepBody: 'Um consultor dedicado entrará em contacto consigo em breve para concluir a disponibilização dos fundos.',
    legalNote: 'Nenhum pagamento pode ser exigido antes da disponibilização dos fundos (art. L.519-6 CMF).',
    whatsappCta: 'Contactar consultor no WhatsApp',
    closing: 'Com os melhores cumprimentos,',
    team: 'A equipa CREDITPRET-COURTAGE',
    dir: 'ltr',
  },
  es: {
    subject: (ref) => `CREDITPRET-COURTAGE — Su solicitud ${ref} ha sido aprobada`,
    badge: 'Solicitud aprobada',
    title: 'Su solicitud de financiación ha sido aprobada',
    greeting: (name) => `Hola ${name},`,
    intro: 'nos complace confirmarle que su solicitud de financiación presentada ante CREDITPRET-COURTAGE ha sido registrada y aprobada.',
    refLabel: 'Referencia del expediente',
    amountLabel: 'Importe aprobado',
    durationLabel: 'Plazo',
    monthsUnit: 'meses',
    monthlyLabel: 'Cuota mensual estimada',
    taegLabel: 'TAEG fijo',
    totalDueLabel: 'Importe total adeudado',
    debitDayLabel: 'Día de cargo',
    firstDueLabel: 'Primera cuota orientativa',
    purposeLabel: 'Finalidad',
    bankLabel: 'Entidad bancaria',
    nextStepTitle: 'Siguiente paso',
    nextStepBody: 'Un asesor dedicado se pondrá en contacto con usted próximamente para finalizar la entrega de los fondos.',
    legalNote: 'No se puede exigir ningún pago antes de la obtención efectiva de los fondos (art. L.519-6 CMF).',
    whatsappCta: 'Contactar a un asesor por WhatsApp',
    closing: 'Un cordial saludo,',
    team: 'El equipo CREDITPRET-COURTAGE',
    dir: 'ltr',
  },
  et: {
    subject: (ref) => `CREDITPRET-COURTAGE — Teie taotlus ${ref} on heaks kiidetud`,
    badge: 'Taotlus heaks kiidetud',
    title: 'Teie rahastustaotlus on heaks kiidetud',
    greeting: (name) => `Tere, ${name},`,
    intro: 'meil on hea meel kinnitada, et Teie CREDITPRET-COURTAGE rahastustaotlus on vastu võetud ja heaks kiidetud.',
    refLabel: 'Taotluse viitenumber',
    amountLabel: 'Heaks kiidetud summa',
    durationLabel: 'Periood',
    monthsUnit: 'kuud',
    monthlyLabel: 'Hinnanguline kuumakse',
    taegLabel: 'Fikseeritud krediidikulukuse määr',
    totalDueLabel: 'Tasutav kogusumma',
    debitDayLabel: 'Maksepäev',
    firstDueLabel: 'Esimene orienteeruv makse',
    purposeLabel: 'Eesmärk',
    bankLabel: 'Pank',
    nextStepTitle: 'Järgmine samm',
    nextStepBody: 'Meie nõustaja võtab Teiega peagi ühendust, et viia lõpule vahendite väljamaksmine.',
    legalNote: 'Enne laenusumma kättesaamist ei nõuta ühtegi ettemaksu (CMF art. L.519-6).',
    whatsappCta: 'Võtke ühendust WhatsAppis',
    closing: 'Lugupidamisega,',
    team: 'CREDITPRET-COURTAGE meeskond',
    dir: 'ltr',
  },
  lt: {
    subject: (ref) => `CREDITPRET-COURTAGE — Jūsų paraiška ${ref} patvirtinta`,
    badge: 'Paraiška patvirtinta',
    title: 'Jūsų finansavimo paraiška sėkmingai patvirtinta',
    greeting: (name) => `Sveiki, ${name},`,
    intro: 'džiaugiamės galėdami patvirtinti, kad jūsų CREDITPRET-COURTAGE finansavimo paraiška gauta ir patvirtinta.',
    refLabel: 'Paraiškos numeris',
    amountLabel: 'Patvirtinta suma',
    durationLabel: 'Trukmė',
    monthsUnit: 'mėn.',
    monthlyLabel: 'Numatoma mėnesio įmoka',
    taegLabel: 'Fiksuota BVKKMN',
    totalDueLabel: 'Bendra mokėtina suma',
    debitDayLabel: 'Nurašymo diena',
    firstDueLabel: 'Pirmoji orientacinė įmoka',
    purposeLabel: 'Paskirtis',
    bankLabel: 'Bankas',
    nextStepTitle: 'Kitas žingsnis',
    nextStepBody: 'Mūsų konsultantas netrukus su jumis susisieks, kad užbaigtų lėšų išmokėjimą.',
    legalNote: 'Iki lėšų išmokėjimo jokie išankstiniai mokėjimai nereikalaujami (CMF L.519-6 str.).',
    whatsappCta: 'Susisiekite per WhatsApp',
    closing: 'Pagarbiai,',
    team: 'CREDITPRET-COURTAGE komanda',
    dir: 'ltr',
  },
  sk: {
    subject: (ref) => `CREDITPRET-COURTAGE — Vaša žiadosť ${ref} bola schválená`,
    badge: 'Žiadosť schválená',
    title: 'Vaša žiadosť o financovanie bola schválená',
    greeting: (name) => `Dobrý deň, ${name},`,
    intro: 's radosťou vám potvrdzujeme, že vaša žiadosť o financovanie v spoločnosti CREDITPRET-COURTAGE bola prijatá a schválená.',
    refLabel: 'Referenčné číslo',
    amountLabel: 'Schválená suma',
    durationLabel: 'Doba splácania',
    monthsUnit: 'mesiacov',
    monthlyLabel: 'Odhadovaná mesačná splátka',
    taegLabel: 'Fixná RPMN',
    totalDueLabel: 'Celková splatná suma',
    debitDayLabel: 'Deň splátky',
    firstDueLabel: 'Prvá orientačná splátka',
    purposeLabel: 'Účel',
    bankLabel: 'Banka',
    nextStepTitle: 'Ďalší krok',
    nextStepBody: 'Náš poradca vás bude čoskoro kontaktovať, aby dokončil vyplatenie finančných prostriedkov.',
    legalNote: 'Pred poskytnutím finančných prostriedkov nie je požadovaná žiadna platba (čl. L.519-6 CMF).',
    whatsappCta: 'Kontaktovať poradcu cez WhatsApp',
    closing: 'S pozdravom,',
    team: 'Tím CREDITPRET-COURTAGE',
    dir: 'ltr',
  },
  sl: {
    subject: (ref) => `CREDITPRET-COURTAGE — Vaša vloga ${ref} je bila odobrena`,
    badge: 'Vloga odobrena',
    title: 'Vaša vloga za financiranje je bila odobrena',
    greeting: (name) => `Pozdravljeni, ${name},`,
    intro: 'z veseljem vam potrjujemo, da je bila vaša vloga za financiranje pri CREDITPRET-COURTAGE prejeta in odobrena.',
    refLabel: 'Referenčna številka',
    amountLabel: 'Odobreni znesek',
    durationLabel: 'Ročnost',
    monthsUnit: 'mesecev',
    monthlyLabel: 'Ocenjeni mesečni obrok',
    taegLabel: 'Fiksna EOM',
    totalDueLabel: 'Skupni znesek za vračilo',
    debitDayLabel: 'Dan bremenitve',
    firstDueLabel: 'Prvi okvirni obrok',
    purposeLabel: 'Namen',
    bankLabel: 'Banka',
    nextStepTitle: 'Naslednji korak',
    nextStepBody: 'Svetovalec vas bo kmalu kontaktiral za zaključitev izplačila sredstev.',
    legalNote: 'Pred izplačilom sredstev ni dovoljeno zahtevati nobenega predplačila (čl. L.519-6 CMF).',
    whatsappCta: 'Kontaktirajte svetovalca prek WhatsAppa',
    closing: 'Lep pozdrav,',
    team: 'Ekipa CREDITPRET-COURTAGE',
    dir: 'ltr',
  },
  en: {
    subject: (ref) => `CREDITPRET-COURTAGE — Your application ${ref} has been approved`,
    badge: 'Application approved',
    title: 'Your financing application has been approved',
    greeting: (name) => `Hello ${name},`,
    intro: 'We are pleased to confirm that your financing application submitted to CREDITPRET-COURTAGE has been received and approved.',
    refLabel: 'File reference',
    amountLabel: 'Approved amount',
    durationLabel: 'Duration',
    monthsUnit: 'months',
    monthlyLabel: 'Estimated monthly payment',
    taegLabel: 'Fixed APR',
    totalDueLabel: 'Total amount due',
    debitDayLabel: 'Direct debit day',
    firstDueLabel: 'Indicative first due date',
    purposeLabel: 'Purpose',
    bankLabel: 'Bank',
    nextStepTitle: 'Next step',
    nextStepBody: 'A dedicated advisor will contact you shortly to finalise disbursement of funds and answer any questions.',
    legalNote: 'No payment of any kind may be requested before funds are actually disbursed (Article L.519-6 CMF).',
    whatsappCta: 'Contact an advisor on WhatsApp',
    closing: 'Kind regards,',
    team: 'The CREDITPRET-COURTAGE Team',
    dir: 'ltr',
  },
  he: {
    subject: (ref) => `CREDITPRET-COURTAGE — בקשתך ${ref} אושרה בהצלחה`,
    badge: 'הבקשה אושרה',
    title: 'בקשת המימון שלך אושרה בהצלחה',
    greeting: (name) => `שלום ${name},`,
    intro: 'אנו שמחים לאשר כי בקשת המימון שהגשת ל-CREDITPRET-COURTAGE התקבלה ואושרה.',
    refLabel: 'מספר אסמכתא',
    amountLabel: 'סכום מאושר',
    durationLabel: 'תקופה',
    monthsUnit: 'חודשים',
    monthlyLabel: 'החזר חודשי משוער',
    taegLabel: 'ריבית שנתית קבועה (APR)',
    totalDueLabel: 'סך כל לתשלום',
    debitDayLabel: 'יום חיוב',
    firstDueLabel: 'מועד תשלום ראשון משוער',
    purposeLabel: 'מטרת ההלוואה',
    bankLabel: 'בנק',
    nextStepTitle: 'השלב הבא',
    nextStepBody: 'יועץ ייעודי ייצור עמך קשר בקרוב להשלמת העברת הכספים ומענה על כל שאלה.',
    legalNote: 'לא ניתן לדרוש תשלום מראש לפני קבלת הכספים בפועל (סעיף L.519-6 CMF).',
    whatsappCta: 'פנה ליועץ בוואטסאפ',
    closing: 'בברכה,',
    team: 'צוות CREDITPRET-COURTAGE',
    dir: 'rtl',
  },
};

function buildClientApprovalEmail(reference, payload, simulation) {
  const copy = CLIENT_EMAIL_COPY[payload.lang] ?? CLIENT_EMAIL_COPY.fr;
  const fullName = stripHeaderNewlines(`${payload.applicant.firstName} ${payload.applicant.lastName}`);
  const amountStr = formatMoney(simulation.amount, payload.lang, 0);
  const monthlyStr = formatMoney(simulation.monthlyPayment, payload.lang, 2);
  const totalDueStr = formatMoney(simulation.totalDue, payload.lang, 2);
  const taegStr = formatPct(simulation.taeg, payload.lang);
  const align = copy.dir === 'rtl' ? 'right' : 'left';
  const oppAlign = copy.dir === 'rtl' ? 'left' : 'right';

  const row = (label, value, highlight = false) => `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #e2e8f0;color:#64748b;font-size:13px;text-align:${align};">${escapeHtml(label)}</td>
      <td style="padding:10px 0;border-bottom:1px solid #e2e8f0;color:${highlight ? '#008758' : '#0b192c'};font-size:14px;font-weight:${highlight ? '700' : '600'};text-align:${oppAlign};">${escapeHtml(value)}</td>
    </tr>`;

  const html = `<!doctype html>
<html lang="${payload.lang}" dir="${copy.dir}">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#f4f7fa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0b192c;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f7fa;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;" dir="${copy.dir}">
        <tr><td style="background:#0b192c;padding:28px 32px;text-align:${align};">
          <div style="font-size:18px;font-weight:800;color:#ffffff;">CREDITPRET-COURTAGE</div>
          <div style="margin-top:12px;display:inline-block;background:#00c881;color:#0b192c;font-size:12px;font-weight:700;padding:5px 12px;border-radius:999px;">${escapeHtml(copy.badge)}</div>
          <h1 style="margin:14px 0 0;font-size:22px;line-height:1.3;color:#ffffff;font-weight:800;">${escapeHtml(copy.title)}</h1>
        </td></tr>
        <tr><td style="padding:28px 32px;text-align:${align};">
          <p style="margin:0 0 12px;font-size:15px;font-weight:600;">${escapeHtml(copy.greeting(fullName))}</p>
          <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#334155;">${escapeHtml(copy.intro)}</p>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:4px 18px;">
            ${row(copy.refLabel, reference)}
            ${row(copy.amountLabel, amountStr, true)}
            ${row(copy.durationLabel, `${simulation.durationMonths} ${copy.monthsUnit}`)}
            ${row(copy.monthlyLabel, monthlyStr, true)}
            ${row(copy.taegLabel, taegStr)}
            ${row(copy.totalDueLabel, totalDueStr)}
            ${row(copy.debitDayLabel, String(simulation.debitDay))}
            ${row(copy.firstDueLabel, simulation.firstDueLabel)}
            ${row(copy.purposeLabel, payload.projectPurpose)}
            ${row(copy.bankLabel, payload.bankName)}
          </table>
          <div style="margin:24px 0;padding:16px 18px;border-radius:12px;background:#e8faf3;border:1px solid #9be8cb;">
            <div style="font-size:13px;font-weight:700;margin-bottom:4px;">${escapeHtml(copy.nextStepTitle)}</div>
            <div style="font-size:13px;line-height:1.55;color:#1e293b;">${escapeHtml(copy.nextStepBody)}</div>
          </div>
          <div style="margin:0 0 24px;">
            <a href="${WHATSAPP_URL}" style="display:inline-block;background:#00c881;color:#0b192c;text-decoration:none;font-size:14px;font-weight:700;padding:12px 22px;border-radius:10px;">${escapeHtml(copy.whatsappCta)} (${WHATSAPP_DISPLAY})</a>
          </div>
          <p style="margin:0 0 4px;font-size:14px;color:#334155;">${escapeHtml(copy.closing)}</p>
          <p style="margin:0;font-size:14px;font-weight:700;">${escapeHtml(copy.team)}</p>
        </td></tr>
        <tr><td style="padding:18px 32px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:11px;line-height:1.5;color:#64748b;text-align:${align};">
          <div>${escapeHtml(copy.legalNote)}</div>
          <div style="margin-top:6px;">CREDITPRET-COURTAGE · SASU RCS Arras 850 981 929 · Vitry-en-Artois, France</div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const text = [
    copy.title,
    '',
    copy.greeting(fullName),
    copy.intro,
    '',
    `${copy.refLabel}: ${reference}`,
    `${copy.amountLabel}: ${amountStr}`,
    `${copy.durationLabel}: ${simulation.durationMonths} ${copy.monthsUnit}`,
    `${copy.monthlyLabel}: ${monthlyStr}`,
    `${copy.taegLabel}: ${taegStr}`,
    `${copy.totalDueLabel}: ${totalDueStr}`,
    `${copy.debitDayLabel}: ${simulation.debitDay}`,
    `${copy.firstDueLabel}: ${simulation.firstDueLabel}`,
    `${copy.purposeLabel}: ${payload.projectPurpose}`,
    `${copy.bankLabel}: ${payload.bankName}`,
    '',
    `${copy.nextStepTitle}: ${copy.nextStepBody}`,
    `${copy.whatsappCta}: ${WHATSAPP_URL} (${WHATSAPP_DISPLAY})`,
    '',
    copy.legalNote,
    '',
    copy.closing,
    copy.team,
  ].join('\n');

  return { subject: stripHeaderNewlines(copy.subject(reference)), html, text };
}

function buildAdminNotificationEmail(reference, submittedAtIso, payload, simulation) {
  const fullName = stripHeaderNewlines(`${payload.applicant.firstName} ${payload.applicant.lastName}`);
  const amountFr = formatMoney(simulation.amount, 'fr', 0);
  const monthlyFr = formatMoney(simulation.monthlyPayment, 'fr', 2);
  const totalDueFr = formatMoney(simulation.totalDue, 'fr', 2);
  const taegFr = formatPct(simulation.taeg, 'fr');
  const incomeFr = formatMoney(payload.applicant.monthlyIncome, 'fr', 0);
  const chargesFr = formatMoney(payload.applicant.monthlyCharges, 'fr', 0);
  const dateFr = new Date(submittedAtIso).toLocaleString('fr-FR', {
    dateStyle: 'full',
    timeStyle: 'short',
  });

  const row = (label, value) => `
    <tr>
      <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;color:#475569;font-size:13px;width:42%;">${escapeHtml(label)}</td>
      <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;color:#0b192c;font-size:13px;font-weight:600;">${escapeHtml(value)}</td>
    </tr>`;

  const subject = stripHeaderNewlines(
    `Dossier ${reference} - Nouvelle demande de ${fullName}`
  );
  const safeClientMailto = `mailto:${encodeURIComponent(payload.applicant.email)}?subject=${encodeURIComponent(`Votre dossier ${reference}`)}`;

  const html = `<!doctype html>
<html lang="fr">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;background:#f4f7fa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0b192c;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:24px 12px;background:#f4f7fa;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #cbd5e1;">
        <tr><td style="background:#0b192c;color:#ffffff;padding:22px 26px;">
          <div style="font-size:12px;font-weight:700;color:#7fffd0;">Suivi de dossier</div>
          <h1 style="margin:6px 0 0;font-size:20px;font-weight:800;">Nouvelle demande : ${escapeHtml(amountFr)}</h1>
          <div style="margin-top:6px;font-size:13px;color:#cbd5e1;">Référence ${escapeHtml(reference)} · ${escapeHtml(dateFr)}</div>
        </td></tr>
        <tr><td style="padding:22px 26px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e2e8f0;border-collapse:collapse;margin-bottom:20px;">
            ${row('Référence', reference)}
            ${row('Palier', simulation.tier.label)}
            ${row('Objet du projet', payload.projectPurpose)}
            ${row('Montant demandé', amountFr)}
            ${row('Durée', `${simulation.durationMonths} mois`)}
            ${row('Mensualité estimée', monthlyFr)}
            ${row('TAEG fixe', taegFr)}
            ${row('Total dû', totalDueFr)}
            ${row('Jour de prélèvement', String(simulation.debitDay))}
            ${row('Banque sélectionnée', payload.bankName)}
            ${row('Langue du client', payload.lang.toUpperCase())}
          </table>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e2e8f0;border-collapse:collapse;margin-bottom:20px;">
            ${row('Statut', payload.applicant.applicantType)}
            ${row('Nom complet', fullName)}
            ${payload.applicant.companyName ? row('Raison sociale', payload.applicant.companyName) : ''}
            ${payload.applicant.siren ? row('SIREN', payload.applicant.siren) : ''}
            ${row('E-mail', payload.applicant.email)}
            ${row('Téléphone', payload.applicant.phone)}
            ${row('Ville', payload.applicant.city)}
            ${row('Situation professionnelle', payload.applicant.employmentStatus)}
            ${row('Revenus / EBE mensuel', incomeFr)}
            ${row('Charges mensuelles', chargesFr)}
          </table>
          <div style="margin:0 0 18px;">
            <a href="${safeClientMailto}" style="display:inline-block;background:#00c881;color:#0b192c;text-decoration:none;font-size:13px;font-weight:700;padding:10px 18px;border-radius:8px;">Répondre au client (${escapeHtml(payload.applicant.email)})</a>
          </div>
          <div style="padding:12px 16px;border-radius:10px;background:#e8faf3;border:1px solid #9be8cb;font-size:12px;">
            Un message automatique confirmant l’approbation a été transmis au client (${escapeHtml(payload.applicant.email)}).
          </div>
        </td></tr>
        <tr><td style="padding:14px 26px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:11px;color:#64748b;">
          Notification interne du site creditpret-courtage.com · SASU RCS Arras 850 981 929 · Vitry-en-Artois, France
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const text = [
    `Nouvelle demande enregistrée (${reference})`,
    `Date : ${dateFr}`,
    `Langue client : ${payload.lang.toUpperCase()}`,
    `Palier : ${simulation.tier.label}`,
    `Objet : ${payload.projectPurpose}`,
    `Montant : ${amountFr} / ${simulation.durationMonths} mois`,
    `Mensualité : ${monthlyFr} (TAEG ${taegFr})`,
    `Total dû : ${totalDueFr}`,
    `Jour de prélèvement : ${simulation.debitDay}`,
    `Banque : ${payload.bankName}`,
    '',
    `Statut : ${payload.applicant.applicantType}`,
    `Nom : ${fullName}`,
    payload.applicant.companyName ? `Société : ${payload.applicant.companyName}` : null,
    payload.applicant.siren ? `SIREN : ${payload.applicant.siren}` : null,
    `E-mail : ${payload.applicant.email}`,
    `Téléphone : ${payload.applicant.phone}`,
    `Ville : ${payload.applicant.city}`,
    `Situation : ${payload.applicant.employmentStatus}`,
    `Revenus / EBE : ${incomeFr}`,
    `Charges : ${chargesFr}`,
    '',
    'Notification interne - creditpret-courtage.com',
  ]
    .filter(Boolean)
    .join('\n');

  return { subject, html, text };
}

function validateApplicationPayload(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Invalid request payload.' };
  }
  const appObj = raw.applicant;
  if (!appObj || typeof appObj !== 'object') {
    return { ok: false, error: 'Missing applicant information.' };
  }

  const rawLang = typeof raw.lang === 'string' ? raw.lang : 'fr';
  const lang = ALLOWED_LANGS.has(rawLang) ? rawLang : 'fr';

  const amountNum = Number(raw.amount);
  if (!Number.isFinite(amountNum) || amountNum < MIN_LOAN_AMOUNT || amountNum > MAX_LOAN_AMOUNT) {
    return { ok: false, error: 'Invalid loan amount.' };
  }
  const amount = Math.round(amountNum);

  const durationNum = Number(raw.durationMonths);
  if (!ALL_ALLOWED_DURATIONS.includes(durationNum)) {
    return { ok: false, error: 'Invalid loan duration.' };
  }

  const debitNum = Number(raw.debitDay);
  if (!DEBIT_DAYS.includes(debitNum)) {
    return { ok: false, error: 'Invalid direct debit day.' };
  }

  const applicantTypeRaw = String(appObj.applicantType ?? 'particulier');
  if (!ALLOWED_APPLICANT_TYPES.has(applicantTypeRaw)) {
    return { ok: false, error: 'Invalid applicant type.' };
  }

  const firstName = cleanString(appObj.firstName, 80);
  const lastName = cleanString(appObj.lastName, 80);
  const email = cleanString(appObj.email, 160).toLowerCase();
  const phone = cleanString(appObj.phone, 32);
  const city = cleanString(appObj.city, 100);
  const employmentStatus = cleanString(appObj.employmentStatus, 80) || 'N/A';
  const companyName = cleanString(appObj.companyName, 140) || undefined;
  const sirenRaw = cleanString(appObj.siren, 20).replace(/\s+/g, '');
  const siren = sirenRaw || undefined;
  const projectPurpose = cleanString(raw.projectPurpose, 160) || 'Financement';
  const bankName = cleanString(raw.bankName, 120) || 'Compte vérifié';

  if (!firstName || !lastName) return { ok: false, error: 'First name and last name are required.' };
  if (!EMAIL_RE.test(email)) return { ok: false, error: 'Invalid email address.' };
  const phoneDigits = phone.replace(/\D/g, '');
  if (phoneDigits.length < 8 || phoneDigits.length > 15) return { ok: false, error: 'Invalid phone number.' };
  if (!city) return { ok: false, error: 'City is required.' };
  if (siren && !/^\d{9}$/.test(siren)) return { ok: false, error: 'Invalid SIREN format.' };

  const monthlyIncome = Number(appObj.monthlyIncome);
  if (!Number.isFinite(monthlyIncome) || monthlyIncome < 600 || monthlyIncome > 100_000_000) {
    return { ok: false, error: 'Invalid monthly income.' };
  }
  const monthlyCharges = Number(appObj.monthlyCharges ?? 0);
  if (!Number.isFinite(monthlyCharges) || monthlyCharges < 0 || monthlyCharges > 100_000_000) {
    return { ok: false, error: 'Invalid monthly charges.' };
  }

  return {
    ok: true,
    data: {
      lang,
      amount,
      durationMonths: durationNum,
      debitDay: debitNum,
      projectPurpose,
      bankName,
      applicant: {
        applicantType: applicantTypeRaw,
        firstName,
        lastName,
        companyName,
        siren,
        email,
        phone,
        city,
        employmentStatus,
        monthlyIncome: Math.round(monthlyIncome),
        monthlyCharges: Math.round(monthlyCharges),
      },
    },
  };
}

function extractSafeSmtpCode(reason) {
  if (!reason || typeof reason !== 'object') return undefined;
  if (typeof reason.code === 'string' && /^[A-Z0-9_]{2,24}$/.test(reason.code)) {
    return reason.code;
  }
  if (typeof reason.responseCode === 'number' && Number.isInteger(reason.responseCode)) {
    return `SMTP_${reason.responseCode}`;
  }
  return undefined;
}

export default async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  let body = req.body;
  if (typeof Buffer !== 'undefined' && Buffer.isBuffer(body)) {
    body = body.toString('utf8');
  }
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      res.status(400).json({ ok: false, code: 'VALIDATION_ERROR', error: 'Invalid JSON body.' });
      return;
    }
  }

  const parsed = validateApplicationPayload(body);
  if (!parsed.ok) {
    res.status(400).json({ ok: false, code: 'VALIDATION_ERROR', error: parsed.error });
    return;
  }

  const reference = `CPC-${new Date().getFullYear()}-${crypto.randomInt(1000, 10000)}${crypto.randomBytes(1).toString('hex').toUpperCase()}`;
  const smtpUser = (process.env.SMTP_USER ?? '').trim();
  const smtpPass = process.env.SMTP_PASS ?? '';

  if (!smtpUser || !smtpPass) {
    res.status(503).json({
      ok: false,
      configured: false,
      reference,
      adminSent: false,
      clientSent: false,
      code: 'SMTP_NOT_CONFIGURED',
      error: 'Hostinger SMTP credentials are not configured on the server.',
    });
    return;
  }

  const host = (process.env.SMTP_HOST ?? 'smtp.hostinger.com').trim();
  const portRaw = Number(process.env.SMTP_PORT ?? '465');
  const port = Number.isInteger(portRaw) && portRaw > 0 && portRaw <= 65535 ? portRaw : 465;
  const secureEnv = (process.env.SMTP_SECURE ?? '').trim().toLowerCase();
  const secure = secureEnv === 'true' ? true : secureEnv === 'false' ? false : port === 465;
  const senderDomain = smtpUser.includes('@') ? smtpUser.split('@')[1] : 'creditpret-courtage.com';
  const adminRecipient = (process.env.ADMIN_EMAIL ?? '').trim() || smtpUser;
  const fromName = stripHeaderNewlines(process.env.MAIL_FROM_NAME ?? 'CreditPret Courtage');
  const sendDate = new Date();
  const adminMsgId = `<${crypto.randomUUID()}@${senderDomain}>`;
  const clientMsgId = `<${crypto.randomUUID()}@${senderDomain}>`;
  const transactionalHeaders = {
    'Auto-Submitted': 'auto-generated',
    'X-Auto-Response-Suppress': 'All',
  };

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user: smtpUser, pass: smtpPass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  const payload = parsed.data;
  const submittedAtIso = sendDate.toISOString();
  const simulation = calculateLoanOffer(payload.amount, payload.durationMonths, payload.debitDay);
  const adminMail = buildAdminNotificationEmail(reference, submittedAtIso, payload, simulation);
  const clientMail = buildClientApprovalEmail(reference, payload, simulation);

  try {
    const [adminRes, clientRes] = await Promise.allSettled([
      transporter.sendMail({
        from: { name: fromName, address: smtpUser },
        to: adminRecipient,
        messageId: adminMsgId,
        date: sendDate,
        headers: transactionalHeaders,
        subject: adminMail.subject,
        text: adminMail.text,
        html: adminMail.html,
      }),
      transporter.sendMail({
        from: { name: fromName, address: smtpUser },
        to: payload.applicant.email,
        ...(adminRecipient !== smtpUser ? { replyTo: adminRecipient } : {}),
        messageId: clientMsgId,
        date: sendDate,
        headers: transactionalHeaders,
        subject: clientMail.subject,
        text: clientMail.text,
        html: clientMail.html,
      }),
    ]);

    const adminSent = adminRes.status === 'fulfilled';
    const clientSent = clientRes.status === 'fulfilled';
    const adminErrCode = adminRes.status === 'rejected' ? extractSafeSmtpCode(adminRes.reason) : undefined;
    const clientErrCode = clientRes.status === 'rejected' ? extractSafeSmtpCode(clientRes.reason) : undefined;

    if (!adminSent) console.error('[mail] Admin send failed:', adminRes.reason);
    if (!clientSent) console.error('[mail] Client send failed:', clientRes.reason);

    if (!adminSent && !clientSent) {
      res.status(502).json({
        ok: false,
        configured: true,
        reference,
        adminSent: false,
        clientSent: false,
        code: 'SMTP_ERROR',
        smtpErrorCode: adminErrCode ?? clientErrCode,
        error: 'Unable to send emails via SMTP server.',
      });
      return;
    }

    res.status(200).json({
      ok: adminSent && clientSent,
      configured: true,
      reference,
      adminSent,
      clientSent,
      smtpErrorCode: adminErrCode ?? clientErrCode,
    });
  } catch (err) {
    console.error('[mail] Unexpected SMTP error:', err);
    res.status(502).json({
      ok: false,
      configured: true,
      reference,
      adminSent: false,
      clientSent: false,
      code: 'SMTP_ERROR',
      smtpErrorCode: extractSafeSmtpCode(err),
      error: 'Unable to send emails via SMTP server.',
    });
  }
}
