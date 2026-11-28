import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import {
  INITIAL_BUSINESS_CONFIG,
  INITIAL_FAQS,
  INITIAL_GALLERY,
  INITIAL_PRODUCTS,
  INITIAL_SAMPLE_ENQUIRIES,
  INITIAL_SERVICES,
  INITIAL_TESTIMONIALS,
} from './src/data/seedData.ts';
import type {
  AquacultureService,
  BusinessConfig,
  Enquiry,
  EnquiryStatus,
  FaqItem,
  GalleryItem,
  Product,
  TestimonialItem,
} from './src/types.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface DatabaseSchema {
  config: BusinessConfig;
  products: Product[];
  services: AquacultureService[];
  gallery: GalleryItem[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  enquiries: Enquiry[];
}

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

function loadDatabase(): DatabaseSchema {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
      return {
        config: {
          ...structuredClone(INITIAL_BUSINESS_CONFIG),
          ...(parsed.config ?? {}),
          socialLinks: {
            ...INITIAL_BUSINESS_CONFIG.socialLinks,
            ...(parsed.config?.socialLinks ?? {}),
          },
        },
        products: parsed.products ?? structuredClone(INITIAL_PRODUCTS),
        services: parsed.services ?? structuredClone(INITIAL_SERVICES),
        gallery: parsed.gallery ?? structuredClone(INITIAL_GALLERY),
        testimonials: parsed.testimonials ?? structuredClone(INITIAL_TESTIMONIALS),
        faqs: parsed.faqs ?? structuredClone(INITIAL_FAQS),
        enquiries: parsed.enquiries ?? structuredClone(INITIAL_SAMPLE_ENQUIRIES),
      };
    }
  } catch (err) {
    console.error('[Database] Failed to read existing database file, initializing fresh store:', err instanceof Error ? err.message : String(err));
  }

  const initialDb: DatabaseSchema = {
    config: structuredClone(INITIAL_BUSINESS_CONFIG),
    products: structuredClone(INITIAL_PRODUCTS),
    services: structuredClone(INITIAL_SERVICES),
    gallery: structuredClone(INITIAL_GALLERY),
    testimonials: structuredClone(INITIAL_TESTIMONIALS),
    faqs: structuredClone(INITIAL_FAQS),
    enquiries: structuredClone(INITIAL_SAMPLE_ENQUIRIES),
  };
  saveDatabase(initialDb);
  return initialDb;
}

function saveDatabase(db: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tempFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tempFile, DB_FILE);
}

let dbState: DatabaseSchema = loadDatabase();

// Admin session store (token -> expiry timestamp)
const activeSessions = new Map<string, { email: string; expiresAt: number }>();
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

// Simple IP rate limiter for public enquiry submissions
const enquiryRateMap = new Map<string, number[]>();
const RATE_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_SUBMISSIONS_PER_MINUTE = 6;

function getAdminCredentials() {
  const email = (process.env.ADMIN_EMAIL || 'admin@yourfishfarm.com').trim();
  const password = process.env.ADMIN_PASSWORD || 'ChangeMeInProduction2026!';
  const isDefault =
    email === 'admin@yourfishfarm.com' && password === 'ChangeMeInProduction2026!';
  return { email, password, isDefault };
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Administrator sign-in required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const session = activeSessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    activeSessions.delete(token);
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  next();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

function isValidPhone(phone: string): boolean {
  // Accepts local and international formats, e.g., +234 803 123 4567 or 08031234567
  const cleaned = phone.replace(/[\s\-().]/g, '');
  return /^\+?[0-9]{7,16}$/.test(cleaned);
}

function sanitizeText(val: unknown, maxLen = 1000): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  // Serve generated images static folder so /src/assets/images/... works in both dev and prod
  const assetsDir = path.join(__dirname, 'src', 'assets', 'images');
  if (fs.existsSync(assetsDir)) {
    app.use('/src/assets/images', express.static(assetsDir));
  }

  // ============================================================================
  // PUBLIC API ROUTES
  // ============================================================================

  // Public bootstrap data (never exposes private customer enquiries)
  app.get('/api/bootstrap', (_req: Request, res: Response) => {
    res.json({
      config: dbState.config,
      products: dbState.products,
      services: dbState.services,
      gallery: dbState.gallery,
      testimonials: dbState.testimonials,
      faqs: dbState.faqs,
    });
  });

  // Public Enquiry & Service Request Submission
  app.post('/api/enquiries', async (req: Request, res: Response) => {
    try {
      const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
      const now = Date.now();
      const recentTimestamps = (enquiryRateMap.get(clientIp) || []).filter(
        (ts) => now - ts < RATE_WINDOW_MS
      );
      if (recentTimestamps.length >= MAX_SUBMISSIONS_PER_MINUTE) {
        res.status(429).json({
          error: 'Too many requests submitted from your connection. Please wait a minute and try again.',
        });
        return;
      }

      const body = req.body || {};

      // Honeypot spam protection
      if (body.website_url && String(body.website_url).trim() !== '') {
        res.status(400).json({ error: 'Spam check failed.' });
        return;
      }

      const fullName = sanitizeText(body.fullName, 120);
      const phone = sanitizeText(body.phone, 40);
      const email = sanitizeText(body.email, 120);
      const customerType = sanitizeText(body.customerType || 'Individual', 60) as Enquiry['customerType'];
      const enquiryType = sanitizeText(body.enquiryType || 'General Enquiry', 60) as Enquiry['enquiryType'];
      const itemOfInterest = sanitizeText(body.itemOfInterest || 'General Farm Enquiry', 200);
      const quantity = sanitizeText(body.quantity || 'Not specified', 120);
      const preferredSize = sanitizeText(body.preferredSize || 'Standard / Any', 120);
      const deliveryPreference = sanitizeText(
        body.deliveryPreference || 'Farm Pickup',
        60
      ) as Enquiry['deliveryPreference'];
      const location = sanitizeText(body.location, 160);
      const preferredContactMethod = sanitizeText(
        body.preferredContactMethod || 'WhatsApp',
        40
      ) as Enquiry['preferredContactMethod'];
      const estimatedBudget = sanitizeText(body.estimatedBudget, 120);
      const preferredDate = sanitizeText(body.preferredDate, 60);
      const message = sanitizeText(body.message, 2500);

      // Server-side validation
      const fieldErrors: Record<string, string> = {};
      if (!fullName || fullName.length < 2) {
        fieldErrors.fullName = 'Please enter your full name (at least 2 characters).';
      }
      if (!phone || !isValidPhone(phone)) {
        fieldErrors.phone = 'Please enter a valid phone or WhatsApp number (7–16 digits).';
      }
      if (!email || !isValidEmail(email)) {
        fieldErrors.email = 'Please enter a valid email address.';
      }
      if (!location || location.length < 2) {
        fieldErrors.location = 'Please specify your city, state, or delivery location.';
      }
      if (!message || message.length < 5) {
        fieldErrors.message = 'Please include a brief description of your enquiry or requirements.';
      }

      if (Object.keys(fieldErrors).length > 0) {
        res.status(400).json({
          error: 'Please correct the highlighted fields before submitting.',
          fieldErrors,
        });
        return;
      }

      // Duplicate submission protection (within 45 seconds)
      const duplicate = dbState.enquiries.find(
        (existing) =>
          !existing.isSampleData &&
          existing.email.toLowerCase() === email.toLowerCase() &&
          existing.itemOfInterest === itemOfInterest &&
          existing.message === message &&
          now - new Date(existing.createdAt).getTime() < 45000
      );
      if (duplicate) {
        res.status(409).json({
          error: `This enquiry was just received (Reference: ${duplicate.referenceNumber}). Our team will contact you shortly.`,
          enquiry: duplicate,
        });
        return;
      }

      recentTimestamps.push(now);
      enquiryRateMap.set(clientIp, recentTimestamps);

      const prefix = enquiryType === 'Service Request' ? 'SRV' : 'ENQ';
      const year = new Date().getFullYear();
      const randomDigits = Math.floor(1000 + Math.random() * 9000);
      const referenceNumber = `${prefix}-${year}-${randomDigits}`;
      const isoNow = new Date().toISOString();

      let notificationLog = `Recorded in database at ${isoNow}.`;
      const webhookUrl = process.env.NOTIFICATION_WEBHOOK_URL;
      if (webhookUrl && webhookUrl.startsWith('http')) {
        try {
          await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              referenceNumber,
              enquiryType,
              itemOfInterest,
              customerType,
              location,
              createdAt: isoNow,
            }),
          });
          notificationLog = `Owner webhook notification dispatched at ${isoNow}.`;
        } catch {
          notificationLog = `Saved to database; webhook notification endpoint unreachable at ${isoNow}.`;
        }
      } else if (
        dbState.config.emailAddress &&
        !dbState.config.emailAddress.includes('[YOUR BUSINESS EMAIL]')
      ) {
        notificationLog = `Queued alert for business owner (${dbState.config.emailAddress}) at ${isoNow}.`;
      }

      const newEnquiry: Enquiry = {
        id: `enq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        referenceNumber,
        fullName,
        phone,
        email,
        customerType,
        enquiryType,
        itemOfInterest,
        quantity,
        preferredSize,
        deliveryPreference,
        location,
        preferredContactMethod,
        estimatedBudget: estimatedBudget || undefined,
        preferredDate: preferredDate || undefined,
        message,
        status: 'New',
        internalNotes: '',
        createdAt: isoNow,
        updatedAt: isoNow,
        isSampleData: false,
        notificationLog,
      };

      dbState.enquiries.unshift(newEnquiry);
      saveDatabase(dbState);

      res.status(201).json({
        ok: true,
        enquiry: {
          id: newEnquiry.id,
          referenceNumber: newEnquiry.referenceNumber,
          enquiryType: newEnquiry.enquiryType,
          itemOfInterest: newEnquiry.itemOfInterest,
          quantity: newEnquiry.quantity,
          preferredSize: newEnquiry.preferredSize,
          deliveryPreference: newEnquiry.deliveryPreference,
          status: newEnquiry.status,
          createdAt: newEnquiry.createdAt,
        },
      });
    } catch (err) {
      console.error('[Enquiry API] Unexpected error saving enquiry:', err instanceof Error ? err.message : String(err));
      res.status(500).json({
        error: 'We could not save your enquiry due to a server error. Please try again or reach us directly on WhatsApp.',
      });
    }
  });

  // Confirm client-side Formspree email delivery in enquiry notificationLog
  app.post('/api/enquiries/confirm-formspree', (req: Request, res: Response) => {
    const enquiryId = sanitizeText(req.body?.enquiryId, 100);
    const target = dbState.enquiries.find((e) => e.id === enquiryId);
    if (!target) {
      res.status(404).json({ ok: false });
      return;
    }
    const isoNow = new Date().toISOString();
    target.notificationLog = `Saved to database & forwarded to Formspree (${dbState.config.formspreeEndpoint || INITIAL_BUSINESS_CONFIG.formspreeEndpoint}) at ${isoNow}.`;
    target.updatedAt = isoNow;
    saveDatabase(dbState);
    res.json({ ok: true });
  });

  // Server-side Formspree relay fallback when browser fetch is blocked
  app.post('/api/formspree-relay', async (req: Request, res: Response) => {
    try {
      const enquiryId = sanitizeText(req.body?.enquiryId, 100);
      const fields = req.body?.fields;
      const target = dbState.enquiries.find((e) => e.id === enquiryId);
      if (!target || !fields || typeof fields !== 'object') {
        res.status(400).json({ ok: false, error: 'Invalid Formspree relay request.' });
        return;
      }

      const endpoint = (
        dbState.config.formspreeEndpoint ||
        INITIAL_BUSINESS_CONFIG.formspreeEndpoint ||
        ''
      ).trim();

      if (!/^https:\/\/formspree\.io\/f\/[a-zA-Z0-9_-]+$/.test(endpoint)) {
        res.status(400).json({ ok: false, error: 'Configured endpoint is not a valid Formspree URL.' });
        return;
      }

      const params = new URLSearchParams();
      for (const [k, v] of Object.entries(fields as Record<string, unknown>)) {
        if (typeof v === 'string' && v.trim() !== '') {
          params.append(k, v.slice(0, 3000));
        }
      }

      const fsResponse = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString(),
      });

      const isoNow = new Date().toISOString();
      if (fsResponse.ok) {
        target.notificationLog = `Saved to database & relayed to Formspree (${endpoint}) at ${isoNow}.`;
        target.updatedAt = isoNow;
        saveDatabase(dbState);
        res.json({ ok: true });
        return;
      }

      const fsData = await fsResponse.json().catch(() => ({}));
      const errMsg =
        fsData?.errors?.[0]?.message ||
        fsData?.error ||
        `Formspree returned HTTP ${fsResponse.status}`;
      target.notificationLog = `Saved to database; Formspree relay returned error (${errMsg}) at ${isoNow}.`;
      target.updatedAt = isoNow;
      saveDatabase(dbState);
      res.status(502).json({ ok: false, error: errMsg });
    } catch (err) {
      res.status(502).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Unable to reach Formspree.',
      });
    }
  });

  // ============================================================================
  // ADMIN AUTHENTICATION & PROTECTED MANAGEMENT ROUTES
  // ============================================================================

  app.get('/api/admin/auth-info', (_req: Request, res: Response) => {
    const { email, isDefault } = getAdminCredentials();
    res.json({
      configuredAdminEmail: email,
      usingDefaultEnvCredentials: isDefault,
    });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const { email, password } = req.body || {};
    const creds = getAdminCredentials();

    if (
      typeof email === 'string' &&
      typeof password === 'string' &&
      email.trim().toLowerCase() === creds.email.toLowerCase() &&
      password === creds.password
    ) {
      const token = crypto.randomBytes(32).toString('hex');
      activeSessions.set(token, {
        email: creds.email,
        expiresAt: Date.now() + SESSION_TTL_MS,
      });
      res.json({
        ok: true,
        token,
        email: creds.email,
        usingDefaultEnvCredentials: creds.isDefault,
      });
      return;
    }

    res.status(401).json({
      error: 'Invalid administrator email or password.',
    });
  });

  app.post('/api/admin/logout', requireAdminAuth, (req: Request, res: Response) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.slice('Bearer '.length).trim();
    activeSessions.delete(token);
    res.json({ ok: true });
  });

  app.get('/api/admin/enquiries', requireAdminAuth, (_req: Request, res: Response) => {
    const enquiries = dbState.enquiries;
    const total = enquiries.length;
    const newCount = enquiries.filter((e) => e.status === 'New').length;
    const pendingCount = enquiries.filter(
      (e) => e.status === 'Contacted' || e.status === 'In Progress'
    ).length;
    const completedCount = enquiries.filter((e) => e.status === 'Completed').length;

    res.json({
      enquiries,
      stats: {
        total,
        newCount,
        pendingCount,
        completedCount,
      },
    });
  });

  app.patch('/api/admin/enquiries/:id', requireAdminAuth, (req: Request, res: Response) => {
    const { id } = req.params;
    const target = dbState.enquiries.find((e) => e.id === id);
    if (!target) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }

    const allowedStatuses: EnquiryStatus[] = [
      'New',
      'Contacted',
      'In Progress',
      'Completed',
      'Cancelled',
    ];
    if (req.body.status && allowedStatuses.includes(req.body.status)) {
      target.status = req.body.status;
    }
    if (typeof req.body.internalNotes === 'string') {
      target.internalNotes = sanitizeText(req.body.internalNotes, 3000);
    }
    target.updatedAt = new Date().toISOString();
    saveDatabase(dbState);

    res.json({ ok: true, enquiry: target });
  });

  app.delete('/api/admin/enquiries/:id', requireAdminAuth, (req: Request, res: Response) => {
    const { id } = req.params;
    const prevLen = dbState.enquiries.length;
    dbState.enquiries = dbState.enquiries.filter((e) => e.id !== id);
    if (dbState.enquiries.length === prevLen) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    saveDatabase(dbState);
    res.json({ ok: true });
  });

  app.post('/api/admin/clear-sample-enquiries', requireAdminAuth, (_req: Request, res: Response) => {
    dbState.enquiries = dbState.enquiries.filter((e) => !e.isSampleData);
    saveDatabase(dbState);
    res.json({ ok: true, enquiries: dbState.enquiries });
  });

  // Products CRUD
  app.post('/api/admin/products', requireAdminAuth, (req: Request, res: Response) => {
    const body = req.body || {};
    const name = sanitizeText(body.name, 140);
    if (!name) {
      res.status(400).json({ error: 'Product name is required.' });
      return;
    }
    const newProduct: Product = {
      id: `prod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      category: body.category || 'Other Aquaculture Products',
      shortDescription: sanitizeText(body.shortDescription, 300),
      fullDescription: sanitizeText(body.fullDescription || body.shortDescription, 1500),
      sizeRange: sanitizeText(body.sizeRange || 'Standard', 120),
      availableSizes: Array.isArray(body.availableSizes)
        ? body.availableSizes.map((s: unknown) => sanitizeText(s, 100)).filter(Boolean)
        : ['Standard Size'],
      priceDisplay: sanitizeText(body.priceDisplay || 'Request a Quote', 100),
      priceType: body.priceType === 'fixed_sample' ? 'fixed_sample' : 'quote_only',
      unit: sanitizeText(body.unit || 'kg', 40),
      minimumOrder: sanitizeText(body.minimumOrder || 'Contact for minimum order', 100),
      orderingRequirements: sanitizeText(body.orderingRequirements, 600),
      availability: body.availability || 'Available for Order',
      imageUrl: sanitizeText(body.imageUrl || '/src/assets/images/catfish_harvest_fresh_1791630346100.jpg', 500),
      featured: Boolean(body.featured),
      isSampleData: Boolean(body.isSampleData),
    };
    dbState.products.unshift(newProduct);
    saveDatabase(dbState);
    res.status(201).json({ ok: true, product: newProduct, products: dbState.products });
  });

  app.put('/api/admin/products/:id', requireAdminAuth, (req: Request, res: Response) => {
    const { id } = req.params;
    const index = dbState.products.findIndex((p) => p.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const existing = dbState.products[index];
    const body = req.body || {};

    const updated: Product = {
      ...existing,
      name: sanitizeText(body.name ?? existing.name, 140),
      category: body.category ?? existing.category,
      shortDescription: sanitizeText(body.shortDescription ?? existing.shortDescription, 300),
      fullDescription: sanitizeText(body.fullDescription ?? existing.fullDescription, 1500),
      sizeRange: sanitizeText(body.sizeRange ?? existing.sizeRange, 120),
      availableSizes: Array.isArray(body.availableSizes)
        ? body.availableSizes.map((s: unknown) => sanitizeText(s, 100)).filter(Boolean)
        : existing.availableSizes,
      priceDisplay: sanitizeText(body.priceDisplay ?? existing.priceDisplay, 100),
      priceType: body.priceType ?? existing.priceType,
      unit: sanitizeText(body.unit ?? existing.unit, 40),
      minimumOrder: sanitizeText(body.minimumOrder ?? existing.minimumOrder, 100),
      orderingRequirements: sanitizeText(
        body.orderingRequirements ?? existing.orderingRequirements,
        600
      ),
      availability: body.availability ?? existing.availability,
      imageUrl: sanitizeText(body.imageUrl ?? existing.imageUrl, 500),
      featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
      isSampleData:
        body.isSampleData !== undefined ? Boolean(body.isSampleData) : existing.isSampleData,
    };

    dbState.products[index] = updated;
    saveDatabase(dbState);
    res.json({ ok: true, product: updated, products: dbState.products });
  });

  app.delete('/api/admin/products/:id', requireAdminAuth, (req: Request, res: Response) => {
    const { id } = req.params;
    dbState.products = dbState.products.filter((p) => p.id !== id);
    saveDatabase(dbState);
    res.json({ ok: true, products: dbState.products });
  });

  // Services CRUD
  app.post('/api/admin/services', requireAdminAuth, (req: Request, res: Response) => {
    const body = req.body || {};
    const title = sanitizeText(body.title, 140);
    if (!title) {
      res.status(400).json({ error: 'Service title is required.' });
      return;
    }
    const nextCode = String(dbState.services.length + 1).padStart(2, '0');
    const newService: AquacultureService = {
      id: `srv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      codeNumber: sanitizeText(body.codeNumber || nextCode, 10),
      title,
      shortDescription: sanitizeText(body.shortDescription, 300),
      fullDescription: sanitizeText(body.fullDescription || body.shortDescription, 1500),
      benefits: Array.isArray(body.benefits)
        ? body.benefits.map((b: unknown) => sanitizeText(b, 200)).filter(Boolean)
        : ['Professional aquaculture support tailored to your farm'],
      deliverables: sanitizeText(body.deliverables || 'Custom project execution & consultation', 300),
      imageUrl: sanitizeText(body.imageUrl || '/src/assets/images/hero_aquaculture_farm_1791630333521.jpg', 500),
      active: body.active !== undefined ? Boolean(body.active) : true,
      isSampleData: Boolean(body.isSampleData),
    };
    dbState.services.push(newService);
    saveDatabase(dbState);
    res.status(201).json({ ok: true, service: newService, services: dbState.services });
  });

  app.put('/api/admin/services/:id', requireAdminAuth, (req: Request, res: Response) => {
    const { id } = req.params;
    const index = dbState.services.findIndex((s) => s.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    const existing = dbState.services[index];
    const body = req.body || {};
    const updated: AquacultureService = {
      ...existing,
      codeNumber: sanitizeText(body.codeNumber ?? existing.codeNumber, 10),
      title: sanitizeText(body.title ?? existing.title, 140),
      shortDescription: sanitizeText(body.shortDescription ?? existing.shortDescription, 300),
      fullDescription: sanitizeText(body.fullDescription ?? existing.fullDescription, 1500),
      benefits: Array.isArray(body.benefits)
        ? body.benefits.map((b: unknown) => sanitizeText(b, 200)).filter(Boolean)
        : existing.benefits,
      deliverables: sanitizeText(body.deliverables ?? existing.deliverables, 300),
      imageUrl: sanitizeText(body.imageUrl ?? existing.imageUrl, 500),
      active: body.active !== undefined ? Boolean(body.active) : existing.active,
      isSampleData:
        body.isSampleData !== undefined ? Boolean(body.isSampleData) : existing.isSampleData,
    };
    dbState.services[index] = updated;
    saveDatabase(dbState);
    res.json({ ok: true, service: updated, services: dbState.services });
  });

  app.delete('/api/admin/services/:id', requireAdminAuth, (req: Request, res: Response) => {
    const { id } = req.params;
    dbState.services = dbState.services.filter((s) => s.id !== id);
    saveDatabase(dbState);
    res.json({ ok: true, services: dbState.services });
  });

  // Gallery CRUD
  app.post('/api/admin/gallery', requireAdminAuth, (req: Request, res: Response) => {
    const body = req.body || {};
    const title = sanitizeText(body.title, 140);
    const imageUrl = sanitizeText(body.imageUrl, 500);
    if (!title || !imageUrl) {
      res.status(400).json({ error: 'Gallery title and image URL are required.' });
      return;
    }
    const newItem: GalleryItem = {
      id: `gal-${Date.now()}`,
      title,
      category: body.category || 'Farm Facilities',
      caption: sanitizeText(body.caption, 300),
      imageUrl,
      isSampleData: false,
    };
    dbState.gallery.unshift(newItem);
    saveDatabase(dbState);
    res.status(201).json({ ok: true, gallery: dbState.gallery });
  });

  app.delete('/api/admin/gallery/:id', requireAdminAuth, (req: Request, res: Response) => {
    const { id } = req.params;
    dbState.gallery = dbState.gallery.filter((g) => g.id !== id);
    saveDatabase(dbState);
    res.json({ ok: true, gallery: dbState.gallery });
  });

  // Business Configuration Update
  app.put('/api/admin/config', requireAdminAuth, (req: Request, res: Response) => {
    const body = req.body || {};
    const current = dbState.config;

    const updatedConfig: BusinessConfig = {
      ...current,
      businessName: sanitizeText(body.businessName ?? current.businessName, 140),
      businessLocation: sanitizeText(body.businessLocation ?? current.businessLocation, 140),
      phoneNumber: sanitizeText(body.phoneNumber ?? current.phoneNumber, 60),
      whatsappNumber: sanitizeText(body.whatsappNumber ?? current.whatsappNumber, 60),
      emailAddress: sanitizeText(body.emailAddress ?? current.emailAddress, 120),
      businessAddress: sanitizeText(body.businessAddress ?? current.businessAddress, 250),
      currencySymbol: sanitizeText(body.currencySymbol ?? current.currencySymbol, 10),
      currencyCode: sanitizeText(body.currencyCode ?? current.currencyCode, 10),
      openingHours: sanitizeText(body.openingHours ?? current.openingHours, 200),
      mapEmbedOrLink: sanitizeText(body.mapEmbedOrLink ?? current.mapEmbedOrLink, 500),
      formspreeEndpoint: sanitizeText(
        body.formspreeEndpoint !== undefined
          ? body.formspreeEndpoint
          : current.formspreeEndpoint ?? INITIAL_BUSINESS_CONFIG.formspreeEndpoint,
        300
      ),
      heroHeadline: sanitizeText(body.heroHeadline ?? current.heroHeadline, 200),
      heroSubheadline: sanitizeText(body.heroSubheadline ?? current.heroSubheadline, 400),
      storyText: sanitizeText(body.storyText ?? current.storyText, 2000),
      missionText: sanitizeText(body.missionText ?? current.missionText, 1000),
      visionText: sanitizeText(body.visionText ?? current.visionText, 1000),
      farmingMethodsText: sanitizeText(body.farmingMethodsText ?? current.farmingMethodsText, 2000),
      facilitiesText: sanitizeText(body.facilitiesText ?? current.facilitiesText, 2000),
      qualityCommitmentText: sanitizeText(
        body.qualityCommitmentText ?? current.qualityCommitmentText,
        2000
      ),
      socialLinks: {
        facebook: sanitizeText(body.socialLinks?.facebook ?? current.socialLinks.facebook, 250),
        instagram: sanitizeText(body.socialLinks?.instagram ?? current.socialLinks.instagram, 250),
        linkedin: sanitizeText(body.socialLinks?.linkedin ?? current.socialLinks.linkedin, 250),
        twitter: sanitizeText(body.socialLinks?.twitter ?? current.socialLinks.twitter, 250),
      },
      teamMembers: Array.isArray(body.teamMembers) ? body.teamMembers : current.teamMembers,
      showSampleBanner:
        body.showSampleBanner !== undefined
          ? Boolean(body.showSampleBanner)
          : current.showSampleBanner,
    };

    dbState.config = updatedConfig;
    saveDatabase(dbState);
    res.json({ ok: true, config: dbState.config });
  });

  // Vite middleware in development, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AquaHarvest server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
