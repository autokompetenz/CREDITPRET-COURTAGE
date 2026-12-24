import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getSmtpDiagnostics,
  sendLoanApplicationEmails,
  validateApplicationPayload,
} from './server/mailer.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Simple in-memory per-IP rate limiter for loan submissions (5 requests / 10 min)
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  if (ipHits.size > 1000) {
    for (const [key, timestamps] of ipHits.entries()) {
      const alive = timestamps.filter((ts) => now - ts < RATE_WINDOW_MS);
      if (alive.length === 0) ipHits.delete(key);
      else ipHits.set(key, alive);
    }
  }
  return false;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(getSmtpDiagnostics());
  });

  app.post('/api/loan-application', async (req, res) => {
    const ip = req.ip || 'unknown';
    if (isRateLimited(ip)) {
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        error: 'Too many requests. Please try again in a few minutes.',
      });
      return;
    }

    const parsed = validateApplicationPayload(req.body);
    if (!parsed.ok) {
      res.status(400).json({
        ok: false,
        code: 'VALIDATION_ERROR',
        error: parsed.error,
      });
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
  });

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ ok: false, error: 'API route not found.' });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtml = path.join(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output missing.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
