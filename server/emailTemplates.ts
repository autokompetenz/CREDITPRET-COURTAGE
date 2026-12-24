import type { LanguageCode } from '../src/i18n/types.ts';
import type { DebitDay, LoanSimulation } from '../src/data/loanData.ts';

export interface ValidatedApplicationPayload {
  lang: LanguageCode;
  amount: number;
  durationMonths: number;
  debitDay: DebitDay;
  projectPurpose: string;
  bankName: string;
  applicant: {
    applicantType: 'particulier' | 'entreprise' | 'patrimoine';
    firstName: string;
    lastName: string;
    companyName?: string;
    siren?: string;
    email: string;
    phone: string;
    city: string;
    employmentStatus: string;
    monthlyIncome: number;
    monthlyCharges: number;
  };
}

export interface GeneratedEmailContext {
  reference: string;
  submittedAtIso: string;
  payload: ValidatedApplicationPayload;
  simulation: LoanSimulation;
}

const WHATSAPP_URL = 'https://wa.me/33757753357';
const WHATSAPP_DISPLAY = '+33 7 57 75 33 57';

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function stripHeaderNewlines(raw: string): string {
  return raw.replace(/[\r\n\0]+/g, ' ').trim();
}

const INTL_LOCALE_MAP: Record<LanguageCode, string> = {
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

function formatMoney(value: number, lang: LanguageCode, decimals = 2): string {
  const locale = INTL_LOCALE_MAP[lang] ?? 'fr-FR';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

function formatPct(value: number, lang: LanguageCode): string {
  const locale = INTL_LOCALE_MAP[lang] ?? 'fr-FR';
  return `${new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)} %`;
}

interface ClientCopy {
  subject: (ref: string) => string;
  badge: string;
  title: string;
  greeting: (name: string) => string;
  intro: string;
  refLabel: string;
  amountLabel: string;
  durationLabel: string;
  monthsUnit: string;
  monthlyLabel: string;
  taegLabel: string;
  totalDueLabel: string;
  debitDayLabel: string;
  firstDueLabel: string;
  purposeLabel: string;
  bankLabel: string;
  nextStepTitle: string;
  nextStepBody: string;
  legalNote: string;
  whatsappCta: string;
  closing: string;
  team: string;
  dir: 'ltr' | 'rtl';
}

const CLIENT_EMAIL_COPY: Record<LanguageCode, ClientCopy> = {
  fr: {
    subject: (ref) => `CREDITPRET-COURTAGE — Votre demande ${ref} a bien été approuvée`,
    badge: 'Demande approuvée',
    title: 'Votre demande de financement a bien été approuvée',
    greeting: (name) => `Bonjour ${name},`,
    intro:
      'Nous avons le plaisir de vous confirmer que votre demande de financement déposée auprès de CREDITPRET-COURTAGE a bien été enregistrée et approuvée.',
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
    nextStepBody:
      'Un conseiller dédié prendra contact avec vous très prochainement afin de finaliser la mise à disposition des fonds et répondre à vos questions.',
    legalNote:
      'Conformément à l’article L.519-6 du Code monétaire et financier, aucun versement de quelque nature que ce soit ne peut être exigé avant l’obtention des fonds.',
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
    intro:
      'wir freuen uns, Ihnen bestätigen zu können, dass Ihr Finanzierungsantrag bei CREDITPRET-COURTAGE eingegangen ist und genehmigt wurde.',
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
    nextStepBody:
      'Ein persönlicher Berater wird sich in Kürze mit Ihnen in Verbindung setzen, um die Auszahlung abzuschließen.',
    legalNote:
      'Vor der Auszahlung der Mittel darf keinerlei Vorauszahlung verlangt werden (Art. L.519-6 CMF).',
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
    intro:
      'siamo lieti di confermarle che la sua richiesta di finanziamento presso CREDITPRET-COURTAGE è stata regolarmente ricevuta e approvata.',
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
    nextStepBody:
      'Un consulente dedicato la contatterà a breve per finalizzare l’erogazione dei fondi.',
    legalNote:
      'Nessun pagamento anticipato può essere richiesto prima dell’erogazione effettiva dei fondi (art. L.519-6 CMF).',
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
    intro:
      'temos o prazer de confirmar que o seu pedido de financiamento submetido à CREDITPRET-COURTAGE foi recebido e aprovado.',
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
    nextStepBody:
      'Um consultor dedicado entrará em contacto consigo em breve para concluir a disponibilização dos fundos.',
    legalNote:
      'Nenhum pagamento pode ser exigido antes da disponibilização dos fundos (art. L.519-6 CMF).',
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
    intro:
      'nos complace confirmarle que su solicitud de financiación presentada ante CREDITPRET-COURTAGE ha sido registrada y aprobada.',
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
    nextStepBody:
      'Un asesor dedicado se pondrá en contacto con usted próximamente para finalizar la entrega de los fondos.',
    legalNote:
      'No se puede exigir ningún pago antes de la obtención efectiva de los fondos (art. L.519-6 CMF).',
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
    intro:
      'meil on hea meel kinnitada, et Teie CREDITPRET-COURTAGE rahastustaotlus on vastu võetud ja heaks kiidetud.',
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
    nextStepBody:
      'Meie nõustaja võtab Teiega peagi ühendust, et viia lõpule vahendite väljamaksmine.',
    legalNote:
      'Enne laenusumma kättesaamist ei nõuta ühtegi ettemaksu (CMF art. L.519-6).',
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
    intro:
      'džiaugiamės galėdami patvirtinti, kad jūsų CREDITPRET-COURTAGE finansavimo paraiška gauta ir patvirtinta.',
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
    nextStepBody:
      'Mūsų konsultantas netrukus su jumis susisieks, kad užbaigtų lėšų išmokėjimą.',
    legalNote:
      'Iki lėšų išmokėjimo jokie išankstiniai mokėjimai nereikalaujami (CMF L.519-6 str.).',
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
    intro:
      's radosťou vám potvrdzujeme, že vaša žiadosť o financovanie v spoločnosti CREDITPRET-COURTAGE bola prijatá a schválená.',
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
    nextStepBody:
      'Náš poradca vás bude čoskoro kontaktovať, aby dokončil vyplatenie finančných prostriedkov.',
    legalNote:
      'Pred poskytnutím finančných prostriedkov nie je požadovaná žiadna platba (čl. L.519-6 CMF).',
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
    intro:
      'z veseljem vam potrjujemo, da je bila vaša vloga za financiranje pri CREDITPRET-COURTAGE prejeta in odobrena.',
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
    nextStepBody:
      'Svetovalec vas bo kmalu kontaktiral za zaključitev izplačila sredstev.',
    legalNote:
      'Pred izplačilom sredstev ni dovoljeno zahtevati nobenega predplačila (čl. L.519-6 CMF).',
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
    intro:
      'We are pleased to confirm that your financing application submitted to CREDITPRET-COURTAGE has been received and approved.',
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
    nextStepBody:
      'A dedicated advisor will contact you shortly to finalise disbursement of funds and answer any questions.',
    legalNote:
      'No payment of any kind may be requested before funds are actually disbursed (Article L.519-6 CMF).',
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
    intro:
      'אנו שמחים לאשר כי בקשת המימון שהגשת ל-CREDITPRET-COURTAGE התקבלה ואושרה.',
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
    nextStepBody:
      'יועץ ייעודי ייצור עמך קשר בקרוב להשלמת העברת הכספים ומענה על כל שאלה.',
    legalNote:
      'לא ניתן לדרוש תשלום מראש לפני קבלת הכספים בפועל (סעיף L.519-6 CMF).',
    whatsappCta: 'פנה ליועץ בוואטסאפ',
    closing: 'בברכה,',
    team: 'צוות CREDITPRET-COURTAGE',
    dir: 'rtl',
  },
};

export function buildClientApprovalEmail(ctx: GeneratedEmailContext): {
  subject: string;
  html: string;
  text: string;
} {
  const { reference, payload, simulation } = ctx;
  const copy = CLIENT_EMAIL_COPY[payload.lang] ?? CLIENT_EMAIL_COPY.fr;
  const fullName = stripHeaderNewlines(
    `${payload.applicant.firstName} ${payload.applicant.lastName}`
  );
  const safeName = escapeHtml(fullName);
  const safeRef = escapeHtml(reference);
  const safePurpose = escapeHtml(payload.projectPurpose);
  const safeBank = escapeHtml(payload.bankName);
  const amountStr = formatMoney(simulation.amount, payload.lang, 0);
  const monthlyStr = formatMoney(simulation.monthlyPayment, payload.lang, 2);
  const totalDueStr = formatMoney(simulation.totalDue, payload.lang, 2);
  const taegStr = formatPct(simulation.taeg, payload.lang);
  const firstDue = simulation.schedule[0]?.dateLabel ?? '-';
  const align = copy.dir === 'rtl' ? 'right' : 'left';
  const oppAlign = copy.dir === 'rtl' ? 'left' : 'right';

  const row = (label: string, value: string, highlight = false) => `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #e2e8f0;color:#64748b;font-size:13px;text-align:${align};">${escapeHtml(label)}</td>
      <td style="padding:10px 0;border-bottom:1px solid #e2e8f0;color:${highlight ? '#008758' : '#0b192c'};font-size:14px;font-weight:${highlight ? '700' : '600'};text-align:${oppAlign};">${escapeHtml(value)}</td>
    </tr>
  `;

  const html = `<!doctype html>
<html lang="${payload.lang}" dir="${copy.dir}">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#f4f7fa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0b192c;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f7fa;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;" dir="${copy.dir}">
          <tr>
            <td style="background:#0b192c;padding:28px 32px;text-align:${align};">
              <div style="font-size:18px;font-weight:800;color:#ffffff;letter-spacing:0.4px;">CREDITPRET-COURTAGE</div>
              <div style="margin-top:12px;display:inline-block;background:#00c881;color:#0b192c;font-size:12px;font-weight:700;padding:5px 12px;border-radius:999px;">
                ${escapeHtml(copy.badge)}
              </div>
              <h1 style="margin:14px 0 0;font-size:22px;line-height:1.3;color:#ffffff;font-weight:800;">
                ${escapeHtml(copy.title)}
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px;text-align:${align};">
              <p style="margin:0 0 12px;font-size:15px;font-weight:600;color:#0b192c;">${escapeHtml(copy.greeting(fullName))}</p>
              <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#334155;">${escapeHtml(copy.intro)}</p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:4px 18px;">
                ${row(copy.refLabel, reference, false)}
                ${row(copy.amountLabel, amountStr, true)}
                ${row(copy.durationLabel, `${simulation.durationMonths} ${copy.monthsUnit}`)}
                ${row(copy.monthlyLabel, monthlyStr, true)}
                ${row(copy.taegLabel, taegStr)}
                ${row(copy.totalDueLabel, totalDueStr)}
                ${row(copy.debitDayLabel, String(simulation.debitDay))}
                ${row(copy.firstDueLabel, firstDue)}
                ${row(copy.purposeLabel, payload.projectPurpose)}
                ${row(copy.bankLabel, payload.bankName)}
              </table>
              <div style="margin:24px 0;padding:16px 18px;border-radius:12px;background:#e8faf3;border:1px solid #9be8cb;">
                <div style="font-size:13px;font-weight:700;color:#0b192c;margin-bottom:4px;">${escapeHtml(copy.nextStepTitle)}</div>
                <div style="font-size:13px;line-height:1.55;color:#1e293b;">${escapeHtml(copy.nextStepBody)}</div>
              </div>
              <div style="margin:0 0 24px;">
                <a href="${WHATSAPP_URL}" style="display:inline-block;background:#00c881;color:#0b192c;text-decoration:none;font-size:14px;font-weight:700;padding:12px 22px;border-radius:10px;">
                  ${escapeHtml(copy.whatsappCta)} (${WHATSAPP_DISPLAY})
                </a>
              </div>
              <p style="margin:0 0 4px;font-size:14px;color:#334155;">${escapeHtml(copy.closing)}</p>
              <p style="margin:0;font-size:14px;font-weight:700;color:#0b192c;">${escapeHtml(copy.team)}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 32px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:11px;line-height:1.5;color:#64748b;text-align:${align};">
              <div>${escapeHtml(copy.legalNote)}</div>
              <div style="margin-top:6px;">CREDITPRET-COURTAGE · SASU RCS Arras 850 981 929 · Vitry-en-Artois, France</div>
              <div style="margin-top:2px;">Ref: ${safeRef} · ${safeName} · ${safePurpose} · ${safeBank}</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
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
    `${copy.firstDueLabel}: ${firstDue}`,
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

  return {
    subject: stripHeaderNewlines(copy.subject(reference)),
    html,
    text,
  };
}

export function buildAdminNotificationEmail(ctx: GeneratedEmailContext): {
  subject: string;
  html: string;
  text: string;
} {
  const { reference, submittedAtIso, payload, simulation } = ctx;
  const fullName = stripHeaderNewlines(
    `${payload.applicant.firstName} ${payload.applicant.lastName}`
  );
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

  const row = (label: string, value: string) => `
    <tr>
      <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;color:#475569;font-size:13px;width:42%;">${escapeHtml(label)}</td>
      <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;color:#0b192c;font-size:13px;font-weight:600;">${escapeHtml(value)}</td>
    </tr>
  `;

  const subject = stripHeaderNewlines(
    `Dossier ${reference} - Nouvelle demande de ${fullName}`
  );
  const safeClientMailto = `mailto:${encodeURIComponent(payload.applicant.email)}?subject=${encodeURIComponent(`Votre dossier ${reference}`)}`;

  const html = `<!doctype html>
<html lang="fr">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;background:#f4f7fa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0b192c;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:24px 12px;background:#f4f7fa;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #cbd5e1;">
          <tr>
            <td style="background:#0b192c;color:#ffffff;padding:22px 26px;">
              <div style="font-size:12px;font-weight:700;color:#7fffd0;">Suivi de dossier</div>
              <h1 style="margin:6px 0 0;font-size:20px;font-weight:800;">Nouvelle demande : ${escapeHtml(amountFr)}</h1>
              <div style="margin-top:6px;font-size:13px;color:#cbd5e1;">Référence ${escapeHtml(reference)} · ${escapeHtml(dateFr)}</div>
            </td>
          </tr>
          <tr>
            <td style="padding:22px 26px;">
              <h2 style="margin:0 0 10px;font-size:14px;color:#0b192c;text-transform:uppercase;letter-spacing:0.4px;">Détails du financement</h2>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e2e8f0;border-radius:10px;border-collapse:collapse;margin-bottom:20px;">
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

              <h2 style="margin:0 0 10px;font-size:14px;color:#0b192c;text-transform:uppercase;letter-spacing:0.4px;">Coordonnées & profil du demandeur</h2>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e2e8f0;border-radius:10px;border-collapse:collapse;margin-bottom:20px;">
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

              <div style="padding:12px 16px;border-radius:10px;background:#e8faf3;border:1px solid #9be8cb;font-size:12px;color:#0b192c;">
                Un message automatique confirmant l’approbation a été transmis au client (${escapeHtml(payload.applicant.email)}) dans la langue « ${escapeHtml(payload.lang.toUpperCase())} ».
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:14px 26px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:11px;color:#64748b;">
              Notification interne du site creditpret-courtage.com · SASU RCS Arras 850 981 929 · Vitry-en-Artois, France
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    `Nouvelle demande enregistrée (${reference})`,
    `Date : ${dateFr}`,
    `Langue client : ${payload.lang.toUpperCase()}`,
    '',
    '--- FINANCEMENT ---',
    `Palier : ${simulation.tier.label}`,
    `Objet : ${payload.projectPurpose}`,
    `Montant : ${amountFr}`,
    `Durée : ${simulation.durationMonths} mois`,
    `Mensualité : ${monthlyFr}`,
    `TAEG fixe : ${taegFr}`,
    `Total dû : ${totalDueFr}`,
    `Jour de prélèvement : ${simulation.debitDay}`,
    `Banque : ${payload.bankName}`,
    '',
    '--- DEMANDEUR ---',
    `Statut : ${payload.applicant.applicantType}`,
    `Nom : ${fullName}`,
    payload.applicant.companyName ? `Société : ${payload.applicant.companyName}` : null,
    payload.applicant.siren ? `SIREN : ${payload.applicant.siren}` : null,
    `E-mail : ${payload.applicant.email}`,
    `Téléphone : ${payload.applicant.phone}`,
    `Ville : ${payload.applicant.city}`,
    `Situation : ${payload.applicant.employmentStatus}`,
    `Revenus / EBE mensuel : ${incomeFr}`,
    `Charges mensuelles : ${chargesFr}`,
    '',
    `Un message automatique d'approbation a été adressé à ${payload.applicant.email}.`,
    'Notification interne - creditpret-courtage.com',
  ]
    .filter((line): line is string => line !== null)
    .join('\n');

  return { subject, html, text };
}
