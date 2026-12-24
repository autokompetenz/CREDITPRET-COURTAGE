import {
  sendLoanApplicationEmails,
  validateApplicationPayload,
} from './mailer.ts';

interface MinimalReq {
  method?: string;
  body?: unknown;
}

interface MinimalRes {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => MinimalRes;
  json: (payload: unknown) => void;
}

export default async function handler(req: MinimalReq, res: MinimalRes) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  let body: unknown = req.body;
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

  const result = await sendLoanApplicationEmails(parsed.data);

  if (!result.configured) {
    res.status(503).json(result);
    return;
  }
  if (!result.ok && !result.adminSent && !result.clientSent) {
    res.status(502).json(result);
    return;
  }

  res.status(200).json(result);
}
