import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import {
  BRAND_PROFILES,
  HOSPITAL_RULES,
  calculateOrderSummary,
  calculateShippingQuote,
} from './server/pdfData.ts';
import { buildOrderReply } from './server/orderReply.ts';
import { ScriptDatabase } from './server/scriptDb.ts';

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const GOOGLE_CALENDAR_API = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';
const EVENT_ID_RE = /^[a-zA-Z0-9_-]{4,128}$/;

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  const match = /^Bearer\s+([A-Za-z0-9._~+/=-]+)$/i.exec(header.trim());
  return match ? match[1] : null;
}

async function createApp() {
  const app = express();
  const db = new ScriptDatabase();

  app.use(express.json({ limit: '256kb' }));

  // Health & Database Stats
  app.get('/api/health', (_req: Request, res: Response) => {
    const scripts = db.getAllScripts();
    const categories = db.getCategories();
    res.json({
      ok: true,
      service: 'supagent-script-api',
      total_scripts: scripts.length,
      categories_count: categories.length,
      hospitals_count: HOSPITAL_RULES.length,
      timestamp: new Date().toISOString(),
    });
  });

  // Search & Filter Scripts
  app.get('/api/scripts', (req: Request, res: Response) => {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const readiness = typeof req.query.readiness === 'string' ? req.query.readiness : '';
    const brand = typeof req.query.brand === 'string' ? req.query.brand : '';
    const source = typeof req.query.source === 'string' ? req.query.source : '';
    const limit = typeof req.query.limit === 'string' ? Number(req.query.limit) : 200;
    const offset = typeof req.query.offset === 'string' ? Number(req.query.offset) : 0;

    const result = db.queryScripts({
      q,
      category,
      readiness,
      brand,
      source,
      limit,
      offset,
    });

    res.json({
      query: { q, category, readiness, brand, source, limit, offset },
      ...result,
    });
  });

  // Get Single Script
  app.get('/api/scripts/:id', (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const found = db.getScriptById(id);
    if (!found) {
      res.status(404).json({ error: 'Script not found', script_id: id });
      return;
    }
    res.json(found);
  });

  // Create Custom Script
  app.post('/api/scripts', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const category = typeof body?.category === 'string' ? body.category.trim() : '';
    const scenario = typeof body?.scenario === 'string' ? body.scenario.trim() : '';
    const script = typeof body?.script === 'string' ? body.script.trim() : '';

    if (!category || !scenario || !script) {
      res.status(400).json({
        error: 'Validation failed: category, scenario, and script are required.',
      });
      return;
    }

    const keywords = Array.isArray(body.keywords)
      ? body.keywords.map((k) => String(k))
      : typeof body.keywords === 'string'
        ? body.keywords.split(',').map((k) => k.trim())
        : [];

    const created = db.createScript({
      category,
      scenario,
      script,
      keywords,
      readiness:
        body.readiness === 'ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง'
          ? 'ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง'
          : 'ใช้เป็นต้นแบบได้',
      use_note: typeof body.use_note === 'string' ? body.use_note : '',
      brand:
        body.brand === 'PMF' || body.brand === 'UB' ? body.brand : 'PMF & UB',
    });

    res.status(201).json(created);
  });

  // Update Script
  app.patch('/api/scripts/:id', (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const body = req.body as Record<string, unknown>;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request body' });
      return;
    }

    const updated = db.updateScript(id, {
      category: typeof body.category === 'string' ? body.category : undefined,
      scenario: typeof body.scenario === 'string' ? body.scenario : undefined,
      script: typeof body.script === 'string' ? body.script : undefined,
      keywords: Array.isArray(body.keywords)
        ? body.keywords.map((k) => String(k))
        : undefined,
      readiness:
        body.readiness === 'ใช้เป็นต้นแบบได้' ||
        body.readiness === 'ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง'
          ? body.readiness
          : undefined,
      use_note: typeof body.use_note === 'string' ? body.use_note : undefined,
      brand:
        body.brand === 'PMF' || body.brand === 'UB' || body.brand === 'PMF & UB'
          ? body.brand
          : undefined,
    });

    if (!updated) {
      res.status(404).json({ error: 'Script not found', script_id: id });
      return;
    }
    res.json(updated);
  });

  // Delete Custom Script (or revert override)
  app.delete('/api/scripts/:id', (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const result = db.deleteScript(id);
    if (!result.deleted && !result.resetOverride) {
      res.status(404).json({
        error: 'Custom script or override not found (core CSV/PDF scripts cannot be permanently deleted).',
      });
      return;
    }
    res.json({ ok: true, ...result });
  });

  // Categories Breakdown
  app.get('/api/categories', (_req: Request, res: Response) => {
    const categories = db.getCategories();
    res.json({ total: categories.length, categories });
  });

  // Hospital Rules Directory
  app.get('/api/policies/hospitals', (req: Request, res: Response) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const mode = typeof req.query.deliveryMode === 'string' ? req.query.deliveryMode : '';

    const items = HOSPITAL_RULES.filter((h) => {
      if (mode && mode !== 'ALL' && h.delivery_mode !== mode) return false;
      if (!q) return true;
      const text = `${h.name} ${h.address} ${h.delivery_mode_label} ${h.required_info} ${h.notes}`.toLowerCase();
      return text.includes(q);
    });

    res.json({ total: items.length, hospitals: items });
  });

  // Shipping Rate Calculator
  app.get('/api/policies/shipping', (req: Request, res: Response) => {
    const brand = req.query.brand === 'UB' ? 'UB' : 'PMF';
    const distanceKm = Number(req.query.distanceKm ?? 5);
    const orderTotal = Number(req.query.orderTotal ?? 1000);
    const express2h = req.query.express2h === 'true';
    const quantity = Number(req.query.quantity ?? 1);
    const orderAt = typeof req.query.orderAt === 'string' ? req.query.orderAt : undefined;

    const quote = calculateShippingQuote({
      brand,
      distanceKm,
      orderTotal,
      express2h,
      quantity,
      orderAt,
    });

    res.json(quote);
  });

  // สรุปยอดชำระ: ยอดสินค้า - โปรสมาชิกครั้งแรก + ค่าโบว์ + ค่าส่ง + ค่าธรรมเนียมบัตรเครดิต
  app.get('/api/orders/summary', (req: Request, res: Response) => {
    const productTotal = Number(req.query.productTotal);
    if (!Number.isFinite(productTotal) || productTotal < 0) {
      res.status(400).json({ error: 'productTotal ต้องเป็นตัวเลข 0 ขึ้นไป' });
      return;
    }

    const distanceKm = Number(req.query.distanceKm ?? 0);
    if (!Number.isFinite(distanceKm) || distanceKm < 0) {
      res.status(400).json({ error: 'distanceKm ต้องเป็นตัวเลข 0 ขึ้นไป' });
      return;
    }

    const summary = calculateOrderSummary({
      brand: req.query.brand === 'UB' ? 'UB' : 'PMF',
      productTotal,
      distanceKm,
      quantity: Number(req.query.quantity ?? 1),
      express2h: req.query.express2h === 'true',
      paymentMethod: req.query.paymentMethod === 'credit_card' ? 'credit_card' : 'transfer',
      firstTimeMember: req.query.firstTimeMember === 'true',
      bow: req.query.bow === 'true',
      orderAt: typeof req.query.orderAt === 'string' ? req.query.orderAt : undefined,
    });

    // เติมสคริปต์สรุปยอดพร้อมส่งจากคลังสคริปต์ (TPL-001 = PMF, TPL-002 = UB)
    res.json({ ...summary, ...buildOrderReply(db, summary) });
  });

  // Brand Profiles (PMF & UB)
  app.get('/api/policies/brands', (_req: Request, res: Response) => {
    res.json({ brands: BRAND_PROFILES });
  });

  // Google Calendar API Proxy Routes (Bearer token verified from client OAuth)
  app.get('/api/calendar/events', async (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (!token) {
      res.status(401).json({ error: 'Missing or invalid Bearer token' });
      return;
    }

    try {
      const timeMin =
        typeof req.query.timeMin === 'string' && !Number.isNaN(Date.parse(req.query.timeMin))
          ? req.query.timeMin
          : new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const maxResults = Math.min(50, Math.max(1, Number(req.query.maxResults) || 25));

      const url = new URL(GOOGLE_CALENDAR_API);
      url.searchParams.set('timeMin', timeMin);
      url.searchParams.set('maxResults', String(maxResults));
      url.searchParams.set('singleEvents', 'true');
      url.searchParams.set('orderBy', 'startTime');

      const upstream = await fetch(url.toString(), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const payload = await upstream.json();
      res.status(upstream.status).json(payload);
    } catch {
      res.status(502).json({ error: 'Failed to contact Google Calendar API' });
    }
  });

  app.post('/api/calendar/events', async (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (!token) {
      res.status(401).json({ error: 'Missing or invalid Bearer token' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const summary = typeof body?.summary === 'string' ? body.summary.trim().slice(0, 200) : '';
    const startDateTime =
      typeof body?.startDateTime === 'string' ? body.startDateTime.trim() : '';
    const endDateTime =
      typeof body?.endDateTime === 'string' ? body.endDateTime.trim() : '';

    if (!summary || !startDateTime || !endDateTime) {
      res.status(400).json({
        error: 'summary, startDateTime, and endDateTime are required.',
      });
      return;
    }

    if (Number.isNaN(Date.parse(startDateTime)) || Number.isNaN(Date.parse(endDateTime))) {
      res.status(400).json({ error: 'Invalid ISO date format for start/end.' });
      return;
    }

    const eventPayload = {
      summary,
      description:
        typeof body.description === 'string' ? body.description.slice(0, 2000) : '',
      location: typeof body.location === 'string' ? body.location.slice(0, 300) : '',
      start: { dateTime: startDateTime, timeZone: 'Asia/Bangkok' },
      end: { dateTime: endDateTime, timeZone: 'Asia/Bangkok' },
    };

    try {
      const upstream = await fetch(GOOGLE_CALENDAR_API, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventPayload),
      });
      const payload = await upstream.json();
      res.status(upstream.status).json(payload);
    } catch {
      res.status(502).json({ error: 'Failed to create Google Calendar event' });
    }
  });

  app.patch('/api/calendar/events/:eventId', async (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (!token) {
      res.status(401).json({ error: 'Missing or invalid Bearer token' });
      return;
    }

    const eventId = String(req.params.eventId || '');
    if (!EVENT_ID_RE.test(eventId)) {
      res.status(400).json({ error: 'Invalid eventId format' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const patchPayload: Record<string, unknown> = {};
    if (typeof body?.summary === 'string' && body.summary.trim()) {
      patchPayload.summary = body.summary.trim().slice(0, 200);
    }
    if (typeof body?.description === 'string') {
      patchPayload.description = body.description.slice(0, 2000);
    }
    if (typeof body?.location === 'string') {
      patchPayload.location = body.location.slice(0, 300);
    }
    if (
      typeof body?.startDateTime === 'string' &&
      !Number.isNaN(Date.parse(body.startDateTime))
    ) {
      patchPayload.start = { dateTime: body.startDateTime, timeZone: 'Asia/Bangkok' };
    }
    if (
      typeof body?.endDateTime === 'string' &&
      !Number.isNaN(Date.parse(body.endDateTime))
    ) {
      patchPayload.end = { dateTime: body.endDateTime, timeZone: 'Asia/Bangkok' };
    }

    try {
      const upstream = await fetch(
        `${GOOGLE_CALENDAR_API}/${encodeURIComponent(eventId)}`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(patchPayload),
        },
      );
      const payload = await upstream.json();
      res.status(upstream.status).json(payload);
    } catch {
      res.status(502).json({ error: 'Failed to update Google Calendar event' });
    }
  });

  app.delete('/api/calendar/events/:eventId', async (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (!token) {
      res.status(401).json({ error: 'Missing or invalid Bearer token' });
      return;
    }

    const eventId = String(req.params.eventId || '');
    if (!EVENT_ID_RE.test(eventId)) {
      res.status(400).json({ error: 'Invalid eventId format' });
      return;
    }

    try {
      const upstream = await fetch(
        `${GOOGLE_CALENDAR_API}/${encodeURIComponent(eventId)}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (upstream.status === 204 || upstream.ok) {
        res.json({ ok: true, deleted: eventId });
        return;
      }
      const payload = await upstream.json();
      res.status(upstream.status).json(payload);
    } catch {
      res.status(502).json({ error: 'Failed to delete Google Calendar event' });
    }
  });

  // Frontend middleware / static serving
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found' });
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`SupAgent Script API server listening on http://${HOST}:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
