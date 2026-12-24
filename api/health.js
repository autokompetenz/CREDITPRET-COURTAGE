export default async function handler(_req, res) {
  const host = (process.env.SMTP_HOST ?? 'smtp.hostinger.com').trim();
  const portRaw = Number(process.env.SMTP_PORT ?? '465');
  const port = Number.isInteger(portRaw) && portRaw > 0 && portRaw <= 65535 ? portRaw : 465;
  const secureEnv = (process.env.SMTP_SECURE ?? '').trim().toLowerCase();
  const secure = secureEnv === 'true' ? true : secureEnv === 'false' ? false : port === 465;
  const user = (process.env.SMTP_USER ?? '').trim();
  const pass = process.env.SMTP_PASS ?? '';
  const admin = (process.env.ADMIN_EMAIL ?? '').trim();

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    ok: true,
    mailConfigured: user.length > 0 && pass.length > 0,
    hasSmtpUser: user.length > 0,
    hasSmtpPass: pass.length > 0,
    hasAdminEmail: admin.length > 0,
    smtpHost: host,
    smtpPort: port,
    smtpSecure: secure,
  });
}
