import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import {
  ALL_ALLOWED_DURATIONS,
  DEBIT_DAYS,
  DebitDay,
  MAX_LOAN_AMOUNT,
  MIN_LOAN_AMOUNT,
  calculateLoanOffer,
} from '../src/data/loanData.ts';
import type { LanguageCode } from '../src/i18n/types.ts';
import {
  ValidatedApplicationPayload,
  buildAdminNotificationEmail,
  buildClientApprovalEmail,
  stripHeaderNewlines,
} from './emailTemplates.ts';

const ALLOWED_LANGS = new Set<LanguageCode>([
  'fr',
  'de',
  'it',
  'pt',
  'es',
  'et',
  'lt',
  'sk',
  'sl',
  'en',
  'he',
]);

const ALLOWED_APPLICANT_TYPES = new Set([
  'particulier',
  'entreprise',
  'patrimoine',
] as const);

const EMAIL_RE = /^[^\s@<>\\,;"']+@[^\s@<>\\,;"']+\.[^\s@<>\\,;"']{2,}$/;

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return stripHeaderNewlines(value).slice(0, maxLen);
}

export function isSmtpConfigured(): boolean {
  const user = (process.env.SMTP_USER ?? '').trim();
  const pass = (process.env.SMTP_PASS ?? '').trim();
  return user.length > 0 && pass.length > 0;
}

export function getSmtpDiagnostics() {
  const host = (process.env.SMTP_HOST ?? 'smtp.hostinger.com').trim();
  const portRaw = Number(process.env.SMTP_PORT ?? '465');
  const port = Number.isInteger(portRaw) && portRaw > 0 && portRaw <= 65535 ? portRaw : 465;
  const secureEnv = (process.env.SMTP_SECURE ?? '').trim().toLowerCase();
  const secure = secureEnv === 'true' ? true : secureEnv === 'false' ? false : port === 465;
  const user = (process.env.SMTP_USER ?? '').trim();
  const pass = process.env.SMTP_PASS ?? '';
  const admin = (process.env.ADMIN_EMAIL ?? '').trim();

  return {
    ok: true,
    mailConfigured: user.length > 0 && pass.length > 0,
    hasSmtpUser: user.length > 0,
    hasSmtpPass: pass.length > 0,
    hasAdminEmail: admin.length > 0,
    smtpHost: host,
    smtpPort: port,
    smtpSecure: secure,
  };
}

export function validateApplicationPayload(
  raw: unknown
): { ok: true; data: ValidatedApplicationPayload } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Invalid request payload.' };
  }

  const body = raw as Record<string, unknown>;
  const applicantRaw = body.applicant;
  if (!applicantRaw || typeof applicantRaw !== 'object') {
    return { ok: false, error: 'Missing applicant information.' };
  }
  const appObj = applicantRaw as Record<string, unknown>;

  const rawLang = typeof body.lang === 'string' ? body.lang : 'fr';
  const lang: LanguageCode = ALLOWED_LANGS.has(rawLang as LanguageCode)
    ? (rawLang as LanguageCode)
    : 'fr';

  const amountNum = Number(body.amount);
  if (
    !Number.isFinite(amountNum) ||
    amountNum < MIN_LOAN_AMOUNT ||
    amountNum > MAX_LOAN_AMOUNT
  ) {
    return { ok: false, error: 'Invalid loan amount.' };
  }
  const amount = Math.round(amountNum);

  const durationNum = Number(body.durationMonths);
  if (!(ALL_ALLOWED_DURATIONS as readonly number[]).includes(durationNum)) {
    return { ok: false, error: 'Invalid loan duration.' };
  }

  const debitNum = Number(body.debitDay) as DebitDay;
  if (!DEBIT_DAYS.includes(debitNum)) {
    return { ok: false, error: 'Invalid direct debit day.' };
  }

  const applicantTypeRaw = String(appObj.applicantType ?? 'particulier');
  if (
    !ALLOWED_APPLICANT_TYPES.has(
      applicantTypeRaw as 'particulier' | 'entreprise' | 'patrimoine'
    )
  ) {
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
  const projectPurpose = cleanString(body.projectPurpose, 160) || 'Financement';
  const bankName = cleanString(body.bankName, 120) || 'Compte vérifié';

  if (!firstName || !lastName) {
    return { ok: false, error: 'First name and last name are required.' };
  }
  if (!EMAIL_RE.test(email)) {
    return { ok: false, error: 'Invalid email address.' };
  }
  const phoneDigits = phone.replace(/\D/g, '');
  if (phoneDigits.length < 8 || phoneDigits.length > 15) {
    return { ok: false, error: 'Invalid phone number.' };
  }
  if (!city) {
    return { ok: false, error: 'City is required.' };
  }
  if (siren && !/^\d{9}$/.test(siren)) {
    return { ok: false, error: 'Invalid SIREN format.' };
  }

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
        applicantType: applicantTypeRaw as 'particulier' | 'entreprise' | 'patrimoine',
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

function generateReference(): string {
  const year = new Date().getFullYear();
  const num = crypto.randomInt(1000, 10000);
  const suffix = crypto.randomBytes(1).toString('hex').toUpperCase();
  return `CPC-${year}-${num}${suffix}`;
}

function extractSafeSmtpCode(reason: unknown): string | undefined {
  if (!reason || typeof reason !== 'object') return undefined;
  const code = (reason as { code?: unknown }).code;
  if (typeof code === 'string' && /^[A-Z0-9_]{2,24}$/.test(code)) {
    return code;
  }
  const responseCode = (reason as { responseCode?: unknown }).responseCode;
  if (typeof responseCode === 'number' && Number.isInteger(responseCode)) {
    return `SMTP_${responseCode}`;
  }
  return undefined;
}

function createHostingerTransporter() {
  const host = (process.env.SMTP_HOST ?? 'smtp.hostinger.com').trim();
  const portRaw = Number(process.env.SMTP_PORT ?? '465');
  const port = Number.isInteger(portRaw) && portRaw > 0 && portRaw <= 65535 ? portRaw : 465;
  const secureEnv = (process.env.SMTP_SECURE ?? '').trim().toLowerCase();
  const secure = secureEnv === 'true' ? true : secureEnv === 'false' ? false : port === 465;
  const user = (process.env.SMTP_USER ?? '').trim();
  const pass = process.env.SMTP_PASS ?? '';

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
}

export interface SendApplicationResult {
  ok: boolean;
  configured: boolean;
  reference: string;
  adminSent: boolean;
  clientSent: boolean;
  code?: 'SMTP_NOT_CONFIGURED' | 'SMTP_ERROR';
  smtpErrorCode?: string;
  error?: string;
}

export async function sendLoanApplicationEmails(
  payload: ValidatedApplicationPayload
): Promise<SendApplicationResult> {
  const reference = generateReference();
  const submittedAtIso = new Date().toISOString();
  const simulation = calculateLoanOffer(
    payload.amount,
    payload.durationMonths,
    payload.debitDay
  );

  if (!isSmtpConfigured()) {
    return {
      ok: false,
      configured: false,
      reference,
      adminSent: false,
      clientSent: false,
      code: 'SMTP_NOT_CONFIGURED',
      error: 'Hostinger SMTP credentials are not configured on the server.',
    };
  }

  const smtpUser = (process.env.SMTP_USER ?? '').trim();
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

  const transporter = createHostingerTransporter();
  const ctx = { reference, submittedAtIso, payload, simulation };
  const adminMail = buildAdminNotificationEmail(ctx);
  const clientMail = buildClientApprovalEmail(ctx);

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
    const adminErrCode =
      adminRes.status === 'rejected' ? extractSafeSmtpCode(adminRes.reason) : undefined;
    const clientErrCode =
      clientRes.status === 'rejected' ? extractSafeSmtpCode(clientRes.reason) : undefined;

    if (!adminSent) {
      console.error('[mail] Failed to send admin notification:', adminRes.reason);
    }
    if (!clientSent) {
      console.error('[mail] Failed to send client approval:', clientRes.reason);
    }

    if (!adminSent && !clientSent) {
      return {
        ok: false,
        configured: true,
        reference,
        adminSent: false,
        clientSent: false,
        code: 'SMTP_ERROR',
        smtpErrorCode: adminErrCode ?? clientErrCode,
        error: 'Unable to send emails via SMTP server.',
      };
    }

    return {
      ok: adminSent && clientSent,
      configured: true,
      reference,
      adminSent,
      clientSent,
      smtpErrorCode: adminErrCode ?? clientErrCode,
    };
  } catch (err) {
    console.error('[mail] Unexpected SMTP transport error:', err);
    return {
      ok: false,
      configured: true,
      reference,
      adminSent: false,
      clientSent: false,
      code: 'SMTP_ERROR',
      smtpErrorCode: extractSafeSmtpCode(err),
      error: 'Unable to send emails via SMTP server.',
    };
  }
}
