import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_BUYER_TYPES = new Set([
  'Retailer / Supermarket',
  'Distributor / Wholesaler',
  'HORECA Buyer',
  'Institution (Applicability Verification)',
]);

const ALLOWED_BRANDS = new Set([
  "Julie's",
  'Roshen',
  'Chiko',
  'Nahil',
  'Captain Dolphin',
  'Koko Kraft',
  'Bika',
  'Coco Royal',
  'Milami',
  'Vida',
]);

interface TradeEnquiryRecord {
  referenceId: string;
  companyName: string;
  contactName: string;
  buyerType: string;
  cityState: string;
  phone: string;
  email: string;
  brands: string[];
  products: string[];
  monthlyVolume: string;
  notes: string;
  submittedAt: string;
}

const enquiryStore: TradeEnquiryRecord[] = [];
const MAX_STORED_ENQUIRIES = 500;

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^0-9]/g, '');
  return digits.length >= 8 && digits.length <= 15 && /^[+0-9()\s-]+$/.test(phone);
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/enquiries', (req: Request, res: Response) => {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      res.status(400).json({ ok: false, error: 'Invalid enquiry payload.' });
      return;
    }

    const companyName = sanitizeText(body.companyName, 140);
    const contactName = sanitizeText(body.contactName, 100);
    const buyerType = sanitizeText(body.buyerType, 60);
    const cityState = sanitizeText(body.cityState, 120);
    const phone = sanitizeText(body.phone, 32);
    const email = sanitizeText(body.email, 160);
    const monthlyVolume = sanitizeText(body.monthlyVolume, 80);
    const notes = sanitizeText(body.notes, 1000);

    const rawBrands: unknown[] = Array.isArray(body.brands) ? body.brands : [];
    const brands = Array.from(
      new Set(
        rawBrands
          .filter((item): item is string => typeof item === 'string')
          .map((item) => item.trim())
          .filter((item) => ALLOWED_BRANDS.has(item)),
      ),
    );

    const rawProducts: unknown[] = Array.isArray(body.products) ? body.products : [];
    const products = Array.from(
      new Set(
        rawProducts
          .filter((item): item is string => typeof item === 'string')
          .map((item) => sanitizeText(item, 140))
          .filter(Boolean),
      ),
    ).slice(0, 60);

    if (companyName.length < 2) {
      res.status(400).json({ ok: false, error: 'Please enter your registered company or store name.' });
      return;
    }
    if (contactName.length < 2) {
      res.status(400).json({ ok: false, error: 'Please enter a contact person name.' });
      return;
    }
    if (!ALLOWED_BUYER_TYPES.has(buyerType)) {
      res.status(400).json({ ok: false, error: 'Please select a valid buyer channel.' });
      return;
    }
    if (cityState.length < 2) {
      res.status(400).json({ ok: false, error: 'Please provide your delivery city and state.' });
      return;
    }
    if (!isValidPhone(phone)) {
      res.status(400).json({ ok: false, error: 'Please enter a valid contact phone number.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ ok: false, error: 'Please enter a valid business email address.' });
      return;
    }
    if (brands.length === 0) {
      res.status(400).json({ ok: false, error: 'Please select at least one brand from our portfolio.' });
      return;
    }

    const referenceId = `RI-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const submittedAt = new Date().toISOString();

    const record: TradeEnquiryRecord = {
      referenceId,
      companyName,
      contactName,
      buyerType,
      cityState,
      phone,
      email,
      brands,
      products,
      monthlyVolume: monthlyVolume || 'Not specified',
      notes,
      submittedAt,
    };

    if (enquiryStore.length >= MAX_STORED_ENQUIRIES) {
      enquiryStore.shift();
    }
    enquiryStore.push(record);

    res.status(201).json({
      ok: true,
      referenceId,
      submittedAt,
      summary: {
        companyName,
        contactName,
        buyerType,
        cityState,
        brands,
        products,
      },
    });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Ratan Impex server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
