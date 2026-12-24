import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Loader2,
  Lock,
  Mail,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  ApplicantType,
  DEBIT_DAYS,
  DebitDay,
  FRENCH_BANKS,
  LoanApplicationRecord,
  MAX_LOAN_AMOUNT,
  MIN_LOAN_AMOUNT,
  calculateLoanOffer,
  getTierForAmount,
} from '../data/loanData';
import { ElanMark } from './Header';
import { useLanguage } from '../i18n/LanguageContext';
import type { LanguageCode } from '../i18n/types';

type EmailDeliveryStatus = 'sent' | 'partial' | 'not_configured';

interface EmailNoticeCopy {
  sending: string;
  sentTitle: string;
  sentBody: (email: string) => string;
  partialTitle: string;
  partialBody: string;
  notConfiguredTitle: string;
  notConfiguredBody: string;
  errorNetwork: string;
  errorRateLimit: string;
  errorGeneric: string;
  phoneInvalid: string;
}

const EMAIL_NOTICE_COPY: Record<LanguageCode, EmailNoticeCopy> = {
  fr: {
    sending: 'Envoi de votre demande et des e-mails…',
    sentTitle: 'E-mails de confirmation envoyés',
    sentBody: (email) =>
      `Un e-mail d’approbation vient d’être envoyé à ${email} et notre équipe a bien reçu votre dossier sur sa boîte mail.`,
    partialTitle: 'Demande enregistrée (envoi partiel)',
    partialBody:
      'Votre dossier a été transmis, mais l’un des e-mails automatiques n’a pas pu être distribué. Vous pouvez aussi nous joindre sur WhatsApp.',
    notConfiguredTitle: 'Service d’e-mail Hostinger à configurer',
    notConfiguredBody:
      'Votre référence de dossier est bien créée, mais les identifiants SMTP Hostinger (SMTP_USER, SMTP_PASS, ADMIN_EMAIL) ne sont pas encore renseignés sur le serveur.',
    errorNetwork: 'Connexion impossible au serveur. Veuillez réessayer.',
    errorRateLimit: 'Trop de demandes envoyées. Merci de patienter quelques minutes.',
    errorGeneric: 'Impossible d’envoyer la demande pour le moment. Veuillez réessayer.',
    phoneInvalid: 'Numéro de téléphone invalide (8 à 15 chiffres requis, ex. +33 6 12 34 56 78).',
  },
  de: {
    sending: 'Antrag und E-Mails werden gesendet…',
    sentTitle: 'Bestätigungs-E-Mails gesendet',
    sentBody: (email) =>
      `Eine Genehmigungs-E-Mail wurde an ${email} gesendet und unser Team wurde benachrichtigt.`,
    partialTitle: 'Antrag gespeichert (teilweiser Versand)',
    partialBody:
      'Ihr Antrag wurde erfasst, aber eine der automatischen E-Mails konnte nicht zugestellt werden.',
    notConfiguredTitle: 'Hostinger-SMTP noch nicht konfiguriert',
    notConfiguredBody:
      'Ihr Aktenzeichen wurde erstellt, aber die SMTP-Zugangsdaten sind auf dem Server noch nicht hinterlegt.',
    errorNetwork: 'Verbindung zum Server fehlgeschlagen. Bitte erneut versuchen.',
    errorRateLimit: 'Zu viele Anfragen. Bitte warten Sie einige Minuten.',
    errorGeneric: 'Der Antrag konnte derzeit nicht gesendet werden.',
    phoneInvalid: 'Ungültige Telefonnummer (8 bis 15 Ziffern erforderlich).',
  },
  it: {
    sending: 'Invio richiesta ed e-mail in corso…',
    sentTitle: 'E-mail di conferma inviate',
    sentBody: (email) =>
      `Un’e-mail di approvazione è stata inviata a ${email} e il nostro team ha ricevuto la pratica.`,
    partialTitle: 'Richiesta registrata (invio parziale)',
    partialBody:
      'La richiesta è stata ricevuta, ma una delle e-mail automatiche non è stata recapitata.',
    notConfiguredTitle: 'SMTP Hostinger da configurare',
    notConfiguredBody:
      'Il riferimento è stato creato, ma le credenziali SMTP del server non sono ancora impostate.',
    errorNetwork: 'Impossibile connettersi al server. Riprova.',
    errorRateLimit: 'Troppe richieste. Attendi qualche minuto.',
    errorGeneric: 'Impossibile inviare la richiesta al momento.',
    phoneInvalid: 'Numero di telefono non valido (8-15 cifre richieste).',
  },
  pt: {
    sending: 'A enviar pedido e e-mails…',
    sentTitle: 'E-mails de confirmação enviados',
    sentBody: (email) =>
      `Foi enviado um e-mail de aprovação para ${email} e a nossa equipa foi notificada.`,
    partialTitle: 'Pedido registado (envio parcial)',
    partialBody:
      'O pedido foi recebido, mas um dos e-mails automáticos não pôde ser entregue.',
    notConfiguredTitle: 'SMTP Hostinger por configurar',
    notConfiguredBody:
      'A referência foi criada, mas as credenciais SMTP ainda não estão configuradas no servidor.',
    errorNetwork: 'Não foi possível ligar ao servidor. Tente novamente.',
    errorRateLimit: 'Demasiados pedidos. Aguarde alguns minutos.',
    errorGeneric: 'Não foi possível enviar o pedido neste momento.',
    phoneInvalid: 'Número de telefone inválido (8 a 15 dígitos).',
  },
  es: {
    sending: 'Enviando solicitud y correos…',
    sentTitle: 'Correos de confirmación enviados',
    sentBody: (email) =>
      `Se ha enviado un correo de aprobación a ${email} y nuestro equipo ha recibido su solicitud.`,
    partialTitle: 'Solicitud registrada (envío parcial)',
    partialBody:
      'Su solicitud fue recibida, pero uno de los correos automáticos no pudo entregarse.',
    notConfiguredTitle: 'SMTP Hostinger por configurar',
    notConfiguredBody:
      'La referencia está creada, pero las credenciales SMTP aún no están configuradas en el servidor.',
    errorNetwork: 'No se pudo conectar con el servidor. Inténtelo de nuevo.',
    errorRateLimit: 'Demasiadas solicitudes. Espere unos minutos.',
    errorGeneric: 'No se pudo enviar la solicitud en este momento.',
    phoneInvalid: 'Número de teléfono inválido (de 8 a 15 dígitos).',
  },
  et: {
    sending: 'Taotluse ja e-kirjade saatmine…',
    sentTitle: 'Kinnituskirjad saadetud',
    sentBody: (email) =>
      `Heakskiitmiskiri saadeti aadressile ${email} ja meie meeskond sai teate.`,
    partialTitle: 'Taotlus salvestatud (osaline saatmine)',
    partialBody:
      'Taotlus on vastu võetud, kuid ühte automaatset e-kirja ei õnnestunud saata.',
    notConfiguredTitle: 'Hostinger SMTP vajab seadistamist',
    notConfiguredBody:
      'Viitenumber loodi, kuid SMTP-andmed pole veel serveris seadistatud.',
    errorNetwork: 'Serveriga ei saadud ühendust. Proovige uuesti.',
    errorRateLimit: 'Liiga palju päringuid. Palun oodake mõni minut.',
    errorGeneric: 'Taotluse saatmine ebaõnnestus.',
    phoneInvalid: 'Vigane telefoninumber (8–15 numbrit).',
  },
  lt: {
    sending: 'Siunčiama paraiška ir el. laiškai…',
    sentTitle: 'Patvirtinimo laiškai išsiųsti',
    sentBody: (email) =>
      `Patvirtinimo laiškas išsiųstas adresu ${email}, o mūsų komanda gavo pranešimą.`,
    partialTitle: 'Paraiška įrašyta (dalinis išsiuntimas)',
    partialBody:
      'Paraiška gauta, tačiau vieno iš automatinių laiškų nepavyko pristatyti.',
    notConfiguredTitle: 'Reikia sukonfigūruoti Hostinger SMTP',
    notConfiguredBody:
      'Numeris sukurtas, tačiau serveryje dar nenustatyti SMTP duomenys.',
    errorNetwork: 'Nepavyko prisijungti prie serverio. Bandykite dar kartą.',
    errorRateLimit: 'Per daug užklausų. Palaukite kelias minutes.',
    errorGeneric: 'Šiuo metu paraiškos išsiųsti nepavyko.',
    phoneInvalid: 'Neteisingas telefono numeris (8–15 skaitmenų).',
  },
  sk: {
    sending: 'Odosielanie žiadosti a e-mailov…',
    sentTitle: 'Potvrdzovacie e-maily odoslané',
    sentBody: (email) =>
      `E-mail o schválení bol odoslaný na ${email} a náš tím dostal vašu žiadosť.`,
    partialTitle: 'Žiadosť uložená (čiastočné odoslanie)',
    partialBody:
      'Žiadosť bola prijatá, ale jeden z automatických e-mailov sa nepodarilo doručiť.',
    notConfiguredTitle: 'SMTP Hostinger nie je nastavené',
    notConfiguredBody:
      'Referenčné číslo bolo vytvorené, no na serveri ešte chýbajú prihlasovacie údaje SMTP.',
    errorNetwork: 'Nepodarilo sa pripojiť k serveru. Skúste to znova.',
    errorRateLimit: 'Príliš veľa požiadaviek. Chvíľu počkajte.',
    errorGeneric: 'Žiadosť sa momentálne nepodarilo odoslať.',
    phoneInvalid: 'Neplatné telefónne číslo (8 až 15 číslic).',
  },
  sl: {
    sending: 'Pošiljanje vloge in e-pošte…',
    sentTitle: 'Potrditveni e-pošti poslani',
    sentBody: (email) =>
      `E-pošta o odobritvi je bila poslana na ${email} in naša ekipa je prejela vašo vlogo.`,
    partialTitle: 'Vloga shranjena (delno pošiljanje)',
    partialBody:
      'Vloga je bila prejeta, vendar ene od samodejnih e-pošt ni bilo mogoče dostaviti.',
    notConfiguredTitle: 'Hostinger SMTP še ni nastavljen',
    notConfiguredBody:
      'Referenčna številka je ustvarjena, vendar podatki SMTP še niso vneseni na strežniku.',
    errorNetwork: 'Povezava s strežnikom ni uspela. Poskusite znova.',
    errorRateLimit: 'Preveč zahtevkov. Počakajte nekaj minut.',
    errorGeneric: 'Vloge trenutno ni bilo mogoče poslati.',
    phoneInvalid: 'Neveljavna telefonska številka (8–15 števk).',
  },
  en: {
    sending: 'Sending application and confirmation emails…',
    sentTitle: 'Confirmation emails sent',
    sentBody: (email) =>
      `An approval email has been sent to ${email} and our team has received your file.`,
    partialTitle: 'Application saved (partial email delivery)',
    partialBody:
      'Your file was received, but one of the automated emails could not be delivered.',
    notConfiguredTitle: 'Hostinger SMTP not configured yet',
    notConfiguredBody:
      'Your reference has been created, but SMTP credentials (SMTP_USER, SMTP_PASS, ADMIN_EMAIL) are not set on the server yet.',
    errorNetwork: 'Unable to reach the server. Please try again.',
    errorRateLimit: 'Too many requests. Please wait a few minutes.',
    errorGeneric: 'Unable to submit your application right now. Please try again.',
    phoneInvalid: 'Invalid phone number (8 to 15 digits required).',
  },
  he: {
    sending: 'שולח את הבקשה ואת הודעות הדוא"ל…',
    sentTitle: 'הודעות האישור נשלחו',
    sentBody: (email) =>
      `מייל אישור נשלח אל ${email} והצוות שלנו קיבל את הבקשה.`,
    partialTitle: 'הבקשה נשמרה (שליחה חלקית)',
    partialBody:
      'הבקשה התקבלה, אך אחד המיילים האוטומטיים לא נשלח.',
    notConfiguredTitle: 'יש להגדיר את Hostinger SMTP',
    notConfiguredBody:
      'מספר האסמכתא נוצר, אך פרטי ה-SMTP עדיין אינם מוגדרים בשרת.',
    errorNetwork: 'לא ניתן להתחבר לשרת. נסה שוב.',
    errorRateLimit: 'יותר מדי בקשות. המתן מספר דקות.',
    errorGeneric: 'לא ניתן לשלוח את הבקשה כרגע.',
    phoneInvalid: 'מספר טלפון לא תקין (נדרשות 8 עד 15 ספרות).',
  },
};

interface FullPageApplicationProps {
  initialAmount: number;
  initialDuration: number;
  initialDebitDay: DebitDay;
  onCancel: () => void;
  onCompleteApplication: (record: LoanApplicationRecord) => void;
}

const PROJECT_PURPOSES = [
  'Trésorerie personnelle',
  'Travaux & Rénovation',
  'Acquisition immobilière',
  'Développement entreprise / BFR',
  'Investissement matériel ou actif',
];

interface ApplicantForm {
  applicantType: ApplicantType;
  firstName: string;
  lastName: string;
  companyName: string;
  siren: string;
  email: string;
  phone: string;
  city: string;
  employmentStatus: string;
  monthlyIncome: string;
  monthlyCharges: string;
}

export const FullPageApplication: React.FC<FullPageApplicationProps> = ({
  initialAmount,
  initialDuration,
  initialDebitDay,
  onCancel,
  onCompleteApplication,
}) => {
  const { t, lang, meta, formatCurrency, formatNumber } = useLanguage();
  const mailCopy = EMAIL_NOTICE_COPY[lang] ?? EMAIL_NOTICE_COPY.fr;
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  const goToStep = (nextStep: 1 | 2 | 3 | 4 | 5) => {
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const fmtShort = (months: number) =>
    months >= 24 && months % 12 === 0
      ? `${months / 12} ${t.simulator.yearsShort}`
      : `${months} ${t.simulator.monthsShort}`;

  const fmtDuration = (months: number) =>
    months >= 12 && months % 12 === 0
      ? `${months / 12} ${t.simulator.yearsShort} (${months} ${t.simulator.monthsShort})`
      : `${months} ${t.simulator.monthsShort}`;
  const [amount, setAmount] = useState<number>(initialAmount);
  const [durationMonths, setDurationMonths] = useState<number>(initialDuration);
  const [debitDay, setDebitDay] = useState<DebitDay>(initialDebitDay);
  const [projectPurpose, setProjectPurpose] = useState<string>(
    initialAmount > 750_000
      ? 'Développement entreprise / BFR'
      : initialAmount > 75_000
        ? 'Acquisition immobilière'
        : 'Trésorerie personnelle'
  );

  const [form, setForm] = useState<ApplicantForm>({
    applicantType: initialAmount > 750_000 ? 'entreprise' : 'particulier',
    firstName: '',
    lastName: '',
    companyName: '',
    siren: '',
    email: '',
    phone: '',
    city: '',
    employmentStatus: initialAmount > 750_000 ? 'Dirigeant' : 'CDI',
    monthlyIncome: initialAmount > 750_000 ? '45000' : '3200',
    monthlyCharges: initialAmount > 750_000 ? '4000' : '450',
  });
  const [formErrors, setFormErrors] = useState<
    Partial<Record<keyof ApplicantForm, string>>
  >({});

  const [bankQuery, setBankQuery] = useState('');
  const [selectedBankId, setSelectedBankId] = useState('');
  const [verifyingBank, setVerifyingBank] = useState(false);
  const [bankVerified, setBankVerified] = useState(false);
  const [docsConfirmed, setDocsConfirmed] = useState(false);

  const [contractAccepted, setContractAccepted] = useState(false);
  const [signatureError, setSignatureError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [emailStatus, setEmailStatus] = useState<EmailDeliveryStatus>('sent');
  const [createdRecord, setCreatedRecord] = useState<LoanApplicationRecord | null>(null);

  const tier = getTierForAmount(amount);
  const simulation = calculateLoanOffer(amount, durationMonths, debitDay);
  const needsCorporateFields =
    form.applicantType === 'entreprise' || amount > 750_000;

  const handleAmountChange = (raw: string) => {
    const cleaned = raw.replace(/[^\d]/g, '');
    if (!cleaned) {
      setAmount(MIN_LOAN_AMOUNT);
      return;
    }
    const val = Math.min(MAX_LOAN_AMOUNT, Math.max(MIN_LOAN_AMOUNT, Number(cleaned)));
    setAmount(val);
    const nextTier = getTierForAmount(val);
    if (!nextTier.durationsMonths.includes(durationMonths)) {
      setDurationMonths(nextTier.defaultDuration);
    }
  };

  const validateStep2 = (): boolean => {
    const errors: Partial<Record<keyof ApplicantForm, string>> = {};
    if (!form.firstName.trim()) errors.firstName = 'Prénom requis';
    if (!form.lastName.trim()) errors.lastName = 'Nom requis';
    if (needsCorporateFields && !form.companyName.trim()) {
      errors.companyName = 'Raison sociale requise pour ce palier';
    }
    if (
      needsCorporateFields &&
      form.siren.trim() &&
      !/^\d{9}$/.test(form.siren.replace(/\s+/g, ''))
    ) {
      errors.siren = 'Le numéro SIREN doit comporter 9 chiffres';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Adresse e-mail invalide';
    }
    const phoneDigits = form.phone.replace(/\D/g, '');
    if (phoneDigits.length < 8 || phoneDigits.length > 15) {
      errors.phone = mailCopy.phoneInvalid;
    }
    if (!form.city.trim()) errors.city = 'Ville requise';
    const incomeNum = Number(form.monthlyIncome);
    if (Number.isNaN(incomeNum) || incomeNum < 600) {
      errors.monthlyIncome = 'Montant mensuel valide requis (≥ 600 €)';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleBankVerify = (bankId: string) => {
    setSelectedBankId(bankId);
    setVerifyingBank(true);
    setBankVerified(false);
    window.setTimeout(() => {
      setVerifyingBank(false);
      setBankVerified(true);
    }, 600);
  };

  const handleFinalize = async () => {
    if (submitting) return;
    if (!contractAccepted) {
      setSignatureError(t.application.consentError);
      return;
    }
    setSignatureError('');
    setSubmitting(true);

    const bank = FRENCH_BANKS.find((b) => b.id === selectedBankId);
    const resolvedBankName = bank ? bank.name : 'Compte vérifié';
    const payload = {
      lang,
      amount,
      durationMonths,
      debitDay,
      projectPurpose,
      bankName: resolvedBankName,
      applicant: {
        applicantType: form.applicantType,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        companyName: form.companyName.trim() || undefined,
        siren: form.siren.trim() || undefined,
        email: form.email.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        employmentStatus: form.employmentStatus,
        monthlyIncome: Number(form.monthlyIncome),
        monthlyCharges: Number(form.monthlyCharges) || 0,
      },
    };

    let ref = `CPC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    let nextEmailStatus: EmailDeliveryStatus = 'sent';

    try {
      const response = await fetch('/api/loan-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const contentType = response.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');
      const data = isJson
        ? ((await response.json().catch(() => ({}))) as {
            ok?: boolean;
            configured?: boolean;
            reference?: string;
            adminSent?: boolean;
            clientSent?: boolean;
            code?: string;
            smtpErrorCode?: string;
            error?: string;
          })
        : {};

      if (data.reference) {
        ref = data.reference;
      }

      if (response.status === 429) {
        setSignatureError(mailCopy.errorRateLimit);
        setSubmitting(false);
        return;
      }

      if (!isJson) {
        setSignatureError(`${mailCopy.errorGeneric} (API_NOT_DEPLOYED · HTTP ${response.status})`);
        setSubmitting(false);
        return;
      }

      if (response.status === 400) {
        const detail = data.error ? ` — ${data.error}` : '';
        setSignatureError(`${mailCopy.errorGeneric} (HTTP 400${detail})`);
        setSubmitting(false);
        return;
      }

      if (response.status === 503 && data.configured === false) {
        nextEmailStatus = 'not_configured';
      } else if (!response.ok || (!data.adminSent && !data.clientSent)) {
        const codePart = data.smtpErrorCode || data.code || `HTTP ${response.status}`;
        setSignatureError(`${mailCopy.errorGeneric} (${codePart})`);
        setSubmitting(false);
        return;
      } else if (data.adminSent && data.clientSent) {
        nextEmailStatus = 'sent';
      } else {
        nextEmailStatus = 'partial';
      }
    } catch {
      setSignatureError(mailCopy.errorNetwork);
      setSubmitting(false);
      return;
    }

    const record: LoanApplicationRecord = {
      id: `${Date.now()}`,
      reference: ref,
      createdAt: new Date().toISOString(),
      amount,
      durationMonths,
      debitDay,
      monthlyPayment: simulation.monthlyPayment,
      totalDue: simulation.totalDue,
      taeg: simulation.taeg,
      tierLabel: tier.label,
      projectPurpose,
      status: amount > 75_000 ? 'en_etude' : 'active',
      applicant: payload.applicant,
      bankName: resolvedBankName,
      schedule: simulation.schedule.map((item) => ({
        ...item,
        paid: false,
      })),
    };

    setEmailStatus(nextEmailStatus);
    setCreatedRecord(record);
    onCompleteApplication(record);
    setSubmitting(false);
    goToStep(5);
  };

  const filteredBanks = FRENCH_BANKS.filter((b) =>
    b.name.toLowerCase().includes(bankQuery.toLowerCase())
  );
  const selectedBank = FRENCH_BANKS.find((b) => b.id === selectedBankId);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#F7F9FB] flex flex-col">
      {/* Dedicated Checkout Header */}
      <header className="sticky top-0 z-30 w-full bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4 min-w-0">
          <button
            type="button"
            onClick={onCancel}
            aria-label={t.application.backHome}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B192C] transition-colors shrink-0 min-h-[40px] px-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0 rtl:rotate-180" />
            <span className="hidden min-[440px]:inline max-w-[110px] sm:max-w-none truncate">
              {t.application.backHome}
            </span>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-base font-extrabold text-[#0B192C] min-w-0">
            <ElanMark className="w-6 h-6 sm:w-7 sm:h-7 shrink-0" />
            <span className="truncate">CREDITPRET-COURTAGE</span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-500 whitespace-nowrap shrink-0">
            <Lock className="w-3.5 h-3.5 text-[#009963] shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{t.application.encrypted}</span>
          </div>
        </div>

        {/* 4-step progress bar */}
        {step < 5 && (
          <div className="border-t border-slate-100 bg-[#F8FAFC] w-full">
            <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3 text-xs min-w-0">
              <div className="flex items-center gap-3 sm:gap-8 overflow-x-auto min-w-0 flex-1 pb-0.5">
                {t.application.stepLabels.map((label, idx) => {
                  const num = idx + 1;
                  return (
                    <span
                      key={num}
                      className={`font-semibold whitespace-nowrap shrink-0 ${
                        step === num
                          ? 'text-[#0B192C]'
                          : step > num
                            ? 'text-[#009963]'
                            : 'text-slate-400'
                      }`}
                    >
                      {label}
                    </span>
                  );
                })}
              </div>
              <span className="text-slate-500 font-semibold tabular-nums whitespace-nowrap shrink-0">
                <span className="hidden min-[400px]:inline">{t.application.stepOf} </span>
                {step} / 4
              </span>
            </div>
          </div>
        )}
      </header>

      {/* Main Split Layout */}
      <main className="flex-1 max-w-7xl w-full min-w-0 mx-auto px-3 sm:px-6 lg:px-8 pt-5 pb-28 sm:py-12">
        {step === 5 && createdRecord ? (
          <div className="max-w-2xl w-full mx-auto bg-white rounded-2xl border border-slate-200 p-5 sm:p-10 text-center space-y-5 sm:space-y-6 min-w-0">
            <div className="w-16 h-16 rounded-full bg-[#E8FAF3] text-[#009963] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-mono text-slate-500 break-all">
                {t.application.refPrefix} · {createdRecord.reference}
              </p>
              <h1 className="text-xl sm:text-3xl font-extrabold text-[#0B192C] mt-1.5 break-words">
                {t.application.confirmTitlePrefix}{' '}
                {formatCurrency(createdRecord.amount, 0)}{' '}
                {t.application.confirmTitleSuffix}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 mt-2 break-words">
                {createdRecord.amount > 75_000
                  ? t.application.confirmBodyHigh
                  : `${t.application.confirmBodyLow} ${createdRecord.bankName} (${createdRecord.applicant.email}).`}
              </p>
            </div>

            <div
              className={`rounded-xl border p-4 text-start text-sm flex items-start gap-3 min-w-0 ${
                emailStatus === 'sent'
                  ? 'border-[#00C881] bg-[#E8FAF3] text-[#0B192C]'
                  : 'border-amber-300 bg-amber-50 text-amber-950'
              }`}
            >
              {emailStatus === 'sent' ? (
                <Mail className="w-5 h-5 text-[#009963] shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              )}
              <div className="space-y-0.5 min-w-0">
                <p className="font-bold break-words">
                  {emailStatus === 'sent'
                    ? mailCopy.sentTitle
                    : emailStatus === 'partial'
                      ? mailCopy.partialTitle
                      : mailCopy.notConfiguredTitle}
                </p>
                <p className="text-xs leading-relaxed opacity-90 break-words">
                  {emailStatus === 'sent'
                    ? mailCopy.sentBody(createdRecord.applicant.email)
                    : emailStatus === 'partial'
                      ? mailCopy.partialBody
                      : mailCopy.notConfiguredBody}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 sm:p-5 text-start text-sm space-y-3 min-w-0">
              <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3">
                <span className="text-slate-500 text-xs sm:text-sm shrink-0">{t.application.summaryTierPurpose}</span>
                <span className="font-semibold text-[#0B192C] sm:text-end break-words">
                  {t.simulator.tierNames[tier.id] ?? createdRecord.tierLabel} · {createdRecord.projectPurpose}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3">
                <span className="text-slate-500 text-xs sm:text-sm shrink-0">{t.application.summaryMonthly}</span>
                <span className="font-semibold text-[#009963] tabular-nums sm:text-end">
                  {formatCurrency(createdRecord.monthlyPayment, 2)} ({fmtShort(createdRecord.durationMonths)})
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3">
                <span className="text-slate-500 text-xs sm:text-sm shrink-0">{t.application.summaryFirstDue}</span>
                <span className="font-semibold text-[#0B192C] sm:text-end">
                  {createdRecord.schedule[0]?.dateLabel}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={onCancel}
                className="w-full sm:w-auto px-6 py-3 bg-[#00C881] hover:bg-[#00B67A] text-[#0B192C] font-bold text-sm rounded-xl transition-colors cursor-pointer"
              >
                {t.application.returnHome}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 lg:space-y-0 lg:grid lg:grid-cols-12 lg:gap-10 items-start min-w-0">
            {/* Compact Mobile Summary Bar */}
            <div className="lg:hidden rounded-2xl bg-[#0B192C] text-white p-4 flex flex-wrap items-center justify-between gap-3 min-w-0">
              <div className="min-w-0">
                <span className="block text-[11px] text-[#7FFFD0] font-medium truncate">
                  {t.simulator.tierNames[tier.id] ?? tier.label} · {fmtShort(durationMonths)}
                </span>
                <span className="text-lg sm:text-xl font-extrabold text-white tabular-nums">
                  {formatCurrency(amount, 0)}
                </span>
              </div>
              <div className="text-end shrink-0">
                <span className="block text-[11px] text-slate-400">
                  {t.simulator.taegLabel} {formatNumber(simulation.taeg, 2)} %
                </span>
                <span className="text-base font-bold text-[#00C881] tabular-nums">
                  {formatCurrency(simulation.monthlyPayment, 2)}
                </span>
              </div>
            </div>

            {/* Left 7 Columns: Step Form */}
            <div className="lg:col-span-7 w-full min-w-0 bg-white rounded-2xl border border-slate-200 p-4 sm:p-8">
              {step === 1 && (
                <div className="space-y-5 sm:space-y-6 min-w-0">
                  <div>
                    <h1 className="text-lg sm:text-2xl font-extrabold text-[#0B192C] break-words">
                      {t.application.step1Title}
                    </h1>
                    <p className="text-sm text-slate-600 mt-1">
                      {t.application.step1Subtitle}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <label
                      htmlFor="fp-purpose"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {t.application.purposeLabel}
                    </label>
                    <select
                      id="fp-purpose"
                      value={projectPurpose}
                      onChange={(e) => setProjectPurpose(e.target.value)}
                      className="w-full min-w-0 max-w-full px-3.5 py-2.5 min-h-[46px] rounded-xl border border-slate-300 text-base sm:text-sm font-medium text-[#0B192C] bg-white focus:border-[#00C881] focus:outline-none"
                    >
                      {PROJECT_PURPOSES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
                    <div className="min-w-0">
                      <label
                        htmlFor="fp-amount"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        {t.application.amountLabel}
                      </label>
                      <div className="flex items-center min-w-0 min-h-[46px] border border-slate-300 focus-within:border-[#00C881] rounded-xl px-3.5 py-2" dir="ltr">
                        <input
                          id="fp-amount"
                          type="text"
                          inputMode="numeric"
                          value={amount.toLocaleString(meta.intlLocale)}
                          onChange={(e) => handleAmountChange(e.target.value)}
                          className="w-full min-w-0 text-base font-bold text-[#0B192C] bg-transparent focus:outline-none tabular-nums"
                        />
                        <span className="text-sm font-bold text-slate-500 ml-2 shrink-0">€</span>
                      </div>
                    </div>

                    <div className="min-w-0">
                      <label
                        htmlFor="fp-duration"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        {t.application.durationLabel}
                      </label>
                      <select
                        id="fp-duration"
                        value={durationMonths}
                        onChange={(e) => setDurationMonths(Number(e.target.value))}
                        className="w-full min-w-0 max-w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-base sm:text-sm font-semibold text-[#0B192C] bg-white focus:border-[#00C881] focus:outline-none"
                      >
                        {tier.durationsMonths.map((m) => (
                          <option key={m} value={m}>
                            {fmtDuration(m)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <span className="block text-xs font-semibold text-slate-700 mb-2">
                      {t.application.debitDayLabel}
                    </span>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                      {DEBIT_DAYS.map((day) => (
                        <button
                          key={day}
                          type="button"
                          onClick={() => setDebitDay(day)}
                          className={`min-h-[44px] min-w-0 px-2 py-2 text-xs font-semibold rounded-xl border transition-colors tabular-nums truncate cursor-pointer ${
                            debitDay === day
                              ? 'border-[#00C881] bg-[#E8FAF3] text-[#0B192C]'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          {day === 1 ? t.simulator.firstDay : `${t.simulator.dayPrefix} ${day}`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex justify-end">
                    <button
                      type="button"
                      onClick={() => goToStep(2)}
                      className="w-full sm:w-auto min-h-[48px] px-6 py-3 bg-[#00C881] hover:bg-[#00B67A] text-[#0B192C] font-bold text-sm rounded-xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span className="truncate">{t.application.continueProfile}</span>
                      <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5 min-w-0">
                  <div>
                    <h1 className="text-lg sm:text-2xl font-extrabold text-[#0B192C] break-words">
                      {t.application.step2Title}
                    </h1>
                    <p className="text-sm text-slate-600 mt-1">
                      {t.application.step2Subtitle}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <span className="block text-xs font-semibold text-slate-700 mb-2">
                      {t.application.applicantStatus}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'particulier', label: t.eligibility.profileParticulier },
                          { id: 'patrimoine', label: t.eligibility.profilePatrimoine },
                          { id: 'entreprise', label: t.eligibility.profileEntreprise },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setForm({ ...form, applicantType: opt.id })}
                          className={`min-h-[44px] min-w-0 py-2.5 px-3 text-xs sm:text-sm font-semibold rounded-xl border transition-colors text-center leading-tight break-words cursor-pointer ${
                            form.applicantType === opt.id
                              ? 'border-[#0B192C] bg-[#0B192C] text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
                    <div className="min-w-0">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.application.firstName}
                      </label>
                      <input
                        type="text"
                        autoComplete="given-name"
                        value={form.firstName}
                        onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                        placeholder="Camille"
                        className="w-full min-w-0 max-w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-base sm:text-sm focus:border-[#00C881] focus:outline-none"
                      />
                      {formErrors.firstName && (
                        <p className="text-xs text-rose-600 mt-1 break-words">
                          {formErrors.firstName}
                        </p>
                      )}
                    </div>

                    <div className="min-w-0">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.application.lastName}
                      </label>
                      <input
                        type="text"
                        autoComplete="family-name"
                        value={form.lastName}
                        onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                        placeholder="Laurent"
                        className="w-full min-w-0 max-w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-base sm:text-sm focus:border-[#00C881] focus:outline-none"
                      />
                      {formErrors.lastName && (
                        <p className="text-xs text-rose-600 mt-1 break-words">
                          {formErrors.lastName}
                        </p>
                      )}
                    </div>

                    {needsCorporateFields && (
                      <>
                        <div className="min-w-0">
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            {t.application.companyName}
                          </label>
                          <input
                            type="text"
                            autoComplete="organization"
                            value={form.companyName}
                            onChange={(e) =>
                              setForm({ ...form, companyName: e.target.value })
                            }
                            placeholder="Atelier Mercier SAS"
                            className="w-full min-w-0 max-w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-base sm:text-sm focus:border-[#00C881] focus:outline-none"
                          />
                          {formErrors.companyName && (
                            <p className="text-xs text-rose-600 mt-1 break-words">
                              {formErrors.companyName}
                            </p>
                          )}
                        </div>

                        <div className="min-w-0">
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            {t.application.siren}
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            dir="ltr"
                            maxLength={9}
                            value={form.siren}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                siren: e.target.value.replace(/\D/g, ''),
                              })
                            }
                            placeholder="812345678"
                            className="w-full min-w-0 max-w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-base sm:text-sm font-mono focus:border-[#00C881] focus:outline-none"
                          />
                          {formErrors.siren && (
                            <p className="text-xs text-rose-600 mt-1 break-words">
                              {formErrors.siren}
                            </p>
                          )}
                        </div>
                      </>
                    )}

                    <div className="min-w-0">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.application.email}
                      </label>
                      <input
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        dir="ltr"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="camille.laurent@exemple.fr"
                        className="w-full min-w-0 max-w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-base sm:text-sm focus:border-[#00C881] focus:outline-none"
                      />
                      {formErrors.email && (
                        <p className="text-xs text-rose-600 mt-1 break-words">{formErrors.email}</p>
                      )}
                    </div>

                    <div className="min-w-0">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.application.phone}
                      </label>
                      <input
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        dir="ltr"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+33 6 12 34 56 78"
                        className="w-full min-w-0 max-w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-base sm:text-sm tabular-nums focus:border-[#00C881] focus:outline-none"
                      />
                      {formErrors.phone && (
                        <p className="text-xs text-rose-600 mt-1 break-words">{formErrors.phone}</p>
                      )}
                    </div>

                    <div className="min-w-0">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.application.city}
                      </label>
                      <input
                        type="text"
                        autoComplete="address-level2"
                        value={form.city}
                        onChange={(e) => setForm({ ...form, city: e.target.value })}
                        placeholder="Paris"
                        className="w-full min-w-0 max-w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-base sm:text-sm focus:border-[#00C881] focus:outline-none"
                      />
                      {formErrors.city && (
                        <p className="text-xs text-rose-600 mt-1 break-words">{formErrors.city}</p>
                      )}
                    </div>

                    <div className="min-w-0">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {needsCorporateFields
                          ? t.application.ebeLabel
                          : t.application.incomeLabel}
                      </label>
                      <input
                        type="number"
                        inputMode="numeric"
                        dir="ltr"
                        min={600}
                        step={100}
                        value={form.monthlyIncome}
                        onChange={(e) =>
                          setForm({ ...form, monthlyIncome: e.target.value })
                        }
                        className="w-full min-w-0 max-w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-base sm:text-sm tabular-nums focus:border-[#00C881] focus:outline-none"
                      />
                      {formErrors.monthlyIncome && (
                        <p className="text-xs text-rose-600 mt-1 break-words">
                          {formErrors.monthlyIncome}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => goToStep(1)}
                      className="min-h-[44px] inline-flex items-center justify-center sm:justify-start gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B192C] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4 shrink-0 rtl:rotate-180" />
                      <span>{t.application.back}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (validateStep2()) goToStep(3);
                      }}
                      className="w-full sm:w-auto min-h-[48px] px-6 py-3 bg-[#00C881] hover:bg-[#00B67A] text-[#0B192C] font-bold text-sm rounded-xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span className="truncate">{t.application.continueBank}</span>
                      <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5 min-w-0">
                  <div>
                    <h1 className="text-lg sm:text-2xl font-extrabold text-[#0B192C] break-words">
                      {t.application.step3Title}
                    </h1>
                    <p className="text-sm text-slate-600 mt-1">
                      {t.application.step3Subtitle}
                    </p>
                  </div>

                  <div className="relative min-w-0">
                    <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={bankQuery}
                      onChange={(e) => setBankQuery(e.target.value)}
                      placeholder={t.application.searchBankPlaceholder}
                      className="w-full min-w-0 max-w-full min-h-[46px] ps-10 pe-4 py-2.5 rounded-xl border border-slate-300 text-base sm:text-sm focus:border-[#00C881] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 min-[380px]:grid-cols-2 sm:grid-cols-3 gap-2.5 min-w-0">
                    {filteredBanks.map((bank) => (
                      <button
                        key={bank.id}
                        type="button"
                        onClick={() => handleBankVerify(bank.id)}
                        className={`min-h-[52px] min-w-0 p-3 rounded-xl border text-start transition-colors flex items-center gap-2.5 cursor-pointer ${
                          selectedBankId === bank.id
                            ? 'border-[#00C881] bg-[#E8FAF3]'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <span
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0"
                          style={{ backgroundColor: bank.color }}
                        >
                          {bank.short}
                        </span>
                        <span className="text-xs font-semibold text-[#0B192C] truncate min-w-0">
                          {bank.name}
                        </span>
                      </button>
                    ))}
                  </div>

                  {verifyingBank && (
                    <div className="p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] flex items-center gap-3 text-sm text-slate-700">
                      <Loader2 className="w-5 h-5 text-[#009963] animate-spin shrink-0" />
                      <span>
                        {t.application.verifyingPrefix} {selectedBank?.name}...
                      </span>
                    </div>
                  )}

                  {bankVerified && selectedBank && (
                    <div className="p-4 rounded-xl border border-[#00C881] bg-[#E8FAF3] flex items-start gap-3 text-sm text-[#0B192C]">
                      <CheckCircle2 className="w-5 h-5 text-[#009963] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">
                          {t.application.syncedPrefix} {selectedBank.name}{' '}
                          {t.application.syncedSuffix}
                        </p>
                        <p className="text-xs text-slate-700 mt-0.5 tabular-nums">
                          {formatCurrency(amount, 0)}
                        </p>
                      </div>
                    </div>
                  )}

                  <label className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={docsConfirmed}
                      onChange={(e) => setDocsConfirmed(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#00C881]"
                    />
                    <span className="text-xs text-slate-700 leading-relaxed">
                      {amount > 75_000
                        ? t.application.docsConfirmHigh
                        : t.application.docsConfirmLow}
                    </span>
                  </label>

                  <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => goToStep(2)}
                      className="min-h-[44px] inline-flex items-center justify-center sm:justify-start gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B192C] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4 shrink-0 rtl:rotate-180" />
                      <span>{t.application.back}</span>
                    </button>
                    <button
                      type="button"
                      disabled={!bankVerified || !docsConfirmed}
                      onClick={() => goToStep(4)}
                      className="w-full sm:w-auto min-h-[48px] px-6 py-3 bg-[#00C881] hover:bg-[#00B67A] disabled:bg-slate-200 disabled:text-slate-400 text-[#0B192C] font-bold text-sm rounded-xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <span className="truncate">{t.application.continueValidation}</span>
                      <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                    </button>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-5 min-w-0">
                  <div className="p-4 rounded-xl bg-[#E8FAF3] border border-[#00C881] flex items-start gap-3 min-w-0">
                    <FileCheck2 className="w-6 h-6 text-[#009963] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <h1 className="font-bold text-[#0B192C] text-base sm:text-lg break-words">
                        {t.application.step4TitlePrefix}{' '}
                        {t.simulator.tierNames[tier.id] ?? tier.label}
                      </h1>
                      <p className="text-xs sm:text-sm text-slate-700 mt-1 break-words">
                        {form.firstName} {form.lastName}
                        {form.companyName ? ` · ${form.companyName}` : ''} —{' '}
                        {formatCurrency(amount, 0)} / {fmtDuration(durationMonths)}{' '}
                        {t.application.step4Ready}
                      </p>
                    </div>
                  </div>

                  <label className="flex items-start gap-3 cursor-pointer min-w-0">
                    <input
                      type="checkbox"
                      checked={contractAccepted}
                      onChange={(e) => {
                        setContractAccepted(e.target.checked);
                        if (e.target.checked) setSignatureError('');
                      }}
                      className="mt-1 w-4 h-4 shrink-0 accent-[#00C881]"
                    />
                    <span className="text-xs text-slate-700 leading-relaxed break-words">
                      {t.application.consentLabel} {selectedBank?.name}.
                    </span>
                  </label>

                  {signatureError && (
                    <p className="text-xs font-medium text-rose-600 break-words">{signatureError}</p>
                  )}

                  <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => goToStep(3)}
                      className="min-h-[44px] inline-flex items-center justify-center sm:justify-start gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B192C] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4 shrink-0 rtl:rotate-180" />
                      <span>{t.application.back}</span>
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => {
                        void handleFinalize();
                      }}
                      className="w-full sm:w-auto min-h-[48px] px-6 py-3 bg-[#00C881] hover:bg-[#00B67A] disabled:opacity-70 text-[#0B192C] font-bold text-sm rounded-xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                    >
                      {submitting && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
                      <span className="text-center leading-tight">{submitting ? mailCopy.sending : t.application.submitFinal}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right 5 Columns: Sticky Permanent Summary (Desktop) */}
            <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-32 bg-[#0B192C] text-white rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="pb-4 border-b border-white/15">
                <p className="text-xs font-semibold text-[#7FFFD0]">
                  {t.application.sidebarTitle}
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1 tabular-nums">
                  {formatCurrency(amount, 0)}
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  {t.simulator.tierNames[tier.id] ?? tier.label} · {projectPurpose}
                </p>
              </div>

              <dl className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-400">{t.application.sidebarMonthly}</dt>
                  <dd className="font-bold text-[#00C881] text-lg tabular-nums">
                    {formatCurrency(simulation.monthlyPayment, 2)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">{t.application.sidebarDuration}</dt>
                  <dd className="font-semibold text-white">
                    {fmtDuration(durationMonths)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">{t.application.sidebarDebitDay}</dt>
                  <dd className="font-semibold text-white">
                    {debitDay === 1 ? t.simulator.firstDay : `${t.simulator.dayPrefix} ${debitDay}`}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">{t.application.sidebarTaeg}</dt>
                  <dd className="font-semibold text-white tabular-nums">
                    {formatNumber(simulation.taeg, 2)} %
                  </dd>
                </div>
                <div className="flex justify-between pt-3 border-t border-white/15">
                  <dt className="text-slate-300">{t.application.sidebarInterest}</dt>
                  <dd className="font-semibold text-white tabular-nums">
                    {formatCurrency(simulation.totalInterest, 0)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-300">{t.application.sidebarTotal}</dt>
                  <dd className="font-bold text-white tabular-nums">
                    {formatCurrency(simulation.totalDue, 0)}
                  </dd>
                </div>
              </dl>

              <div className="pt-4 border-t border-white/15 text-xs text-slate-300 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#00C881] shrink-0 mt-0.5" />
                <span>
                  {t.simulator.tierDelays[tier.id] ?? tier.responseDelay}.{' '}
                  {t.application.sidebarFooter}
                </span>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
};
