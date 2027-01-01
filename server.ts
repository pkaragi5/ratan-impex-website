import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSupabaseEnquiryRepository } from './src/server/supabaseEnquiryRepo.ts';
import { createResendEnquiryMailer } from './src/server/resendMailer.ts';
import { processEnquirySubmission } from './src/server/enquiryService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const ipSubmissionLog = new Map<string, number[]>();

function isRateLimited(ipKey: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recent = (ipSubmissionLog.get(ipKey) || []).filter((ts) => ts > windowStart);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipSubmissionLog.set(ipKey, recent);
    return true;
  }

  recent.push(now);
  ipSubmissionLog.set(ipKey, recent);

  if (ipSubmissionLog.size > 2000) {
    for (const [key, timestamps] of ipSubmissionLog.entries()) {
      if (timestamps.every((ts) => ts <= windowStart)) {
        ipSubmissionLog.delete(key);
      }
    }
  }

  return false;
}

const enquiryRepo = createSupabaseEnquiryRepository();
const enquiryMailer = createResendEnquiryMailer();

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      storageConfigured: enquiryRepo.isConfigured(),
      emailConfigured: Boolean(process.env.RESEND_API_KEY?.trim()),
    });
  });

  app.post('/api/enquiries', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        ok: false,
        error:
          'Too many enquiry attempts from this network in a short time. Please wait a few minutes or contact +91 80747 05165 directly.',
      });
      return;
    }

    try {
      const outcome = await processEnquirySubmission(req.body, {
        repo: enquiryRepo,
        mailer: enquiryMailer,
      });
      res.status(outcome.status).json(outcome.body);
    } catch (err) {
      console.error('Unhandled /api/enquiries error:', err);
      res.status(500).json({
        ok: false,
        error:
          'Unexpected server error recording your enquiry. Please try again or call +91 80747 05165.',
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: { server: httpServer },
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        setHeaders(res, filePath) {
          const rel = path.relative(distDir, filePath).split(path.sep).join('/');
          if (rel.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          } else if (
            /^assets\/[^/]+-[A-Za-z0-9_-]{8,}\.(js|css|webp|woff2?)$/.test(rel)
          ) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (
            rel.startsWith('products/') ||
            rel.startsWith('assets/') ||
            rel.startsWith('src/assets/')
          ) {
            res.setHeader('Cache-Control', 'public, max-age=604800');
          }
        },
      }),
    );
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Ratan Impex server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
