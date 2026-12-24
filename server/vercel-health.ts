import { getSmtpDiagnostics } from './mailer.ts';

interface MinimalReq {
  method?: string;
}

interface MinimalRes {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => MinimalRes;
  json: (payload: unknown) => void;
}

export default async function handler(_req: MinimalReq, res: MinimalRes) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json(getSmtpDiagnostics());
}
