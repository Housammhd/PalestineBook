import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_SITE_CONTENT } from './server/defaultContent.ts';
import type {
  DesignAnnotation,
  ReaderInquiry,
  SiteContent,
} from './src/shared/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(__dirname, 'data');
const CONTENT_FILE = path.join(DATA_DIR, 'content.json');
const ANNOTATIONS_FILE = path.join(DATA_DIR, 'annotations.json');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');
const AUTH_FILE = path.join(DATA_DIR, 'auth.json');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

function ensureDataDirs(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

ensureDataDirs();

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) {
      return fallback;
    }
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonFileAtomic(filePath: string, data: unknown, mode?: number): void {
  ensureDataDirs();
  const tempPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), { encoding: 'utf-8', mode });
  fs.renameSync(tempPath, filePath);
}

// Initialize content.json if absent
if (!fs.existsSync(CONTENT_FILE)) {
  writeJsonFileAtomic(CONTENT_FILE, DEFAULT_SITE_CONTENT);
}
if (!fs.existsSync(ANNOTATIONS_FILE)) {
  writeJsonFileAtomic(ANNOTATIONS_FILE, []);
}
if (!fs.existsSync(INQUIRIES_FILE)) {
  writeJsonFileAtomic(INQUIRIES_FILE, []);
}

// --- Security Helpers ---

interface StoredAuthRecord {
  salt: string;
  hash: string;
  createdAt: string;
}

interface SessionRecord {
  createdAt: number;
  expiresAt: number;
}

const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const activeSessions = new Map<string, SessionRecord>();

function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

function getStoredAuth(): StoredAuthRecord | null {
  return readJsonFile<StoredAuthRecord | null>(AUTH_FILE, null);
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function verifyPasswordAgainstStored(password: string, record: StoredAuthRecord): boolean {
  const derived = crypto.scryptSync(password, record.salt, 64);
  const storedBuf = Buffer.from(record.hash, 'hex');
  if (derived.length !== storedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, storedBuf);
}

function createSession(): string {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  activeSessions.set(token, { createdAt: now, expiresAt: now + SESSION_TTL_MS });
  return token;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

function isTokenValid(token: string | null): boolean {
  if (!token) return false;
  const session = activeSessions.get(token);
  if (!session) return false;
  if (Date.now() > session.expiresAt) {
    activeSessions.delete(token);
    return false;
  }
  return true;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!isTokenValid(token)) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  next();
}

// Simple sliding-window rate limiter for auth and public form endpoints
const rateBuckets = new Map<string, number[]>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(key) || []).filter((t) => now - t < windowMs);
  if (timestamps.length >= maxRequests) {
    rateBuckets.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateBuckets.set(key, timestamps);
  return true;
}

function isSafeUrl(url: string, allowRelativeAssets: boolean): boolean {
  const trimmed = url.trim();
  if (trimmed === '') return true;
  if (allowRelativeAssets) {
    if (
      trimmed.startsWith('/src/assets/') ||
      trimmed.startsWith('/assets/') ||
      trimmed.startsWith('/uploads/')
    ) {
      return !trimmed.includes('..');
    }
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function sanitizeSiteContent(input: unknown): { valid: true; data: SiteContent } | { valid: false; error: string } {
  if (!input || typeof input !== 'object') {
    return { valid: false, error: 'Invalid content payload.' };
  }
  const obj = input as Partial<SiteContent>;
  if (!obj.siteCopy || !Array.isArray(obj.chapters) || !Array.isArray(obj.plates) || !Array.isArray(obj.editions) || !Array.isArray(obj.routeStops) || !obj.theme) {
    return { valid: false, error: 'Missing required content sections.' };
  }

  // Validate URLs on plates
  for (const plate of obj.plates) {
    if (typeof plate.imageUrl === 'string' && !isSafeUrl(plate.imageUrl, true)) {
      return { valid: false, error: `Invalid image URL on plate "${plate.title || plate.id}". Only http(s) or uploaded paths are allowed.` };
    }
  }

  // Validate URLs on editions
  for (const edition of obj.editions) {
    if (typeof edition.externalUrl === 'string' && !isSafeUrl(edition.externalUrl, false)) {
      return { valid: false, error: `Invalid purchase URL on "${edition.editionType || edition.id}". Only http(s) URLs are allowed.` };
    }
  }

  // Validate theme hex colors and fontScale
  const theme = obj.theme;
  const colorFields: Array<keyof typeof theme> = [
    'bgCanvas',
    'bgSecondary',
    'accentPrimary',
    'accentSecondary',
    'inkDark',
    'borderBrass',
  ];
  for (const field of colorFields) {
    const val = theme[field];
    if (typeof val !== 'string' || !HEX_COLOR_RE.test(val)) {
      return { valid: false, error: `Invalid hex color for theme.${field}.` };
    }
  }
  const scale = Number(theme.fontScale);
  if (!Number.isFinite(scale) || scale < 0.85 || scale > 1.25) {
    return { valid: false, error: 'Theme fontScale must be between 0.85 and 1.25.' };
  }

  const sanitized: SiteContent = {
    siteCopy: obj.siteCopy,
    chapters: obj.chapters,
    plates: obj.plates,
    routeStops: obj.routeStops,
    editions: obj.editions,
    theme: {
      bgCanvas: theme.bgCanvas,
      bgSecondary: theme.bgSecondary,
      accentPrimary: theme.accentPrimary,
      accentSecondary: theme.accentSecondary,
      inkDark: theme.inkDark,
      borderBrass: theme.borderBrass,
      fontScale: scale,
    },
    updatedAt: new Date().toISOString(),
  };
  return { valid: true, data: sanitized };
}

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const EXT_TO_MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

function verifyImageMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (mimeType === 'image/gif') {
    return buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38;
  }
  if (mimeType === 'image/webp') {
    return (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);

  // JSON body limit accommodates validated base64 image uploads up to ~7MB encoded (~5MB raw)
  app.use(express.json({ limit: '8mb' }));

  // --- Serve uploaded images safely ---
  app.get('/uploads/:filename', (req: Request, res: Response) => {
    const rawName = String(req.params.filename || '');
    const safeName = path.basename(rawName);
    if (safeName !== rawName || !/^[a-zA-Z0-9._-]+$/.test(safeName)) {
      res.status(400).send('Invalid filename');
      return;
    }
    const ext = path.extname(safeName).toLowerCase();
    const mime = EXT_TO_MIME[ext];
    if (!mime) {
      res.status(404).send('Not found');
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, safeName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).send('Forbidden');
      return;
    }
    if (!fs.existsSync(resolved)) {
      res.status(404).send('Not found');
      return;
    }
    res.setHeader('Content-Type', mime);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(resolved);
  });

  // --- Auth Endpoints ---
  app.get('/api/auth/status', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const envConfigured = getEnvAdminPassword().length > 0;
    const stored = getStoredAuth();
    const needsSetup = !envConfigured && !stored;
    res.json({
      authenticated: isTokenValid(token),
      needsSetup,
      envConfigured,
    });
  });

  app.post('/api/auth/setup', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`setup:${ip}`, 10, 60_000)) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
      return;
    }
    if (getEnvAdminPassword().length > 0 || getStoredAuth() !== null) {
      res.status(409).json({ error: 'Admin password is already configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Please choose an admin passphrase of at least 8 characters.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    const record: StoredAuthRecord = {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    };
    writeJsonFileAtomic(AUTH_FILE, record, 0o600);
    const token = createSession();
    res.status(201).json({ token, message: 'Admin passphrase saved securely.' });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`login:${ip}`, 15, 60_000)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait one minute.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Passphrase is required.' });
      return;
    }

    const envPass = getEnvAdminPassword();
    if (envPass.length > 0) {
      if (!timingSafeCompareStrings(password, envPass)) {
        res.status(401).json({ error: 'Invalid admin passphrase.' });
        return;
      }
      const token = createSession();
      res.json({ token });
      return;
    }

    const stored = getStoredAuth();
    if (!stored) {
      res.status(409).json({ error: 'Admin passphrase has not been set up yet.' });
      return;
    }
    if (!verifyPasswordAgainstStored(password, stored)) {
      res.status(401).json({ error: 'Invalid admin passphrase.' });
      return;
    }
    const token = createSession();
    res.json({ token });
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) {
      activeSessions.delete(token);
    }
    res.json({ ok: true });
  });

  // --- Site Content Endpoints ---
  app.get('/api/content', (_req: Request, res: Response) => {
    const content = readJsonFile<SiteContent>(CONTENT_FILE, DEFAULT_SITE_CONTENT);
    res.json(content);
  });

  app.put('/api/content', requireAdmin, (req: Request, res: Response) => {
    const result = sanitizeSiteContent(req.body);
    if (result.valid === false) {
      res.status(400).json({ error: result.error });
      return;
    }
    writeJsonFileAtomic(CONTENT_FILE, result.data);
    res.json(result.data);
  });

  app.post('/api/content/reset', requireAdmin, (_req: Request, res: Response) => {
    const fresh: SiteContent = {
      ...DEFAULT_SITE_CONTENT,
      updatedAt: new Date().toISOString(),
    };
    writeJsonFileAtomic(CONTENT_FILE, fresh);
    res.json(fresh);
  });

  // --- Image Upload Endpoint (Admin only) ---
  app.post('/api/upload', requireAdmin, (req: Request, res: Response) => {
    const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim().toLowerCase() : '';
    const dataBase64 = typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64.trim() : '';

    const ext = MIME_TO_EXT[mimeType];
    if (!ext) {
      res.status(400).json({ error: 'Unsupported image format. Please upload JPG, PNG, WebP, or GIF.' });
      return;
    }
    if (!dataBase64) {
      res.status(400).json({ error: 'Image data is required.' });
      return;
    }

    const stripped = dataBase64.includes(',') ? dataBase64.split(',').pop() || '' : dataBase64;
    const buffer = Buffer.from(stripped, 'base64');
    if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'Image must be smaller than 5 MB.' });
      return;
    }
    if (!verifyImageMagicBytes(buffer, mimeType)) {
      res.status(400).json({ error: 'Uploaded file signature does not match the declared image type.' });
      return;
    }

    const fileName = `plate_${Date.now()}_${crypto.randomBytes(6).toString('hex')}${ext}`;
    const destPath = path.resolve(UPLOADS_DIR, fileName);
    if (!destPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }
    fs.writeFileSync(destPath, buffer);
    res.status(201).json({ url: `/uploads/${fileName}` });
  });

  // --- Design Annotations Endpoints (Admin only) ---
  app.get('/api/annotations', requireAdmin, (_req: Request, res: Response) => {
    const notes = readJsonFile<DesignAnnotation[]>(ANNOTATIONS_FILE, []);
    res.json(notes);
  });

  app.post('/api/annotations', requireAdmin, (req: Request, res: Response) => {
    const section = String(req.body?.section || 'Page').trim().slice(0, 120);
    const selector = String(req.body?.selector || 'body').trim().slice(0, 240);
    const elementText = String(req.body?.elementText || '').trim().slice(0, 160);
    const comment = String(req.body?.comment || '').trim().slice(0, 1000);
    const xPercent = Math.min(100, Math.max(0, Number(req.body?.xPercent) || 50));
    const yPx = Math.max(0, Number(req.body?.yPx) || 0);

    if (!comment) {
      res.status(400).json({ error: 'Annotation comment cannot be empty.' });
      return;
    }

    const existing = readJsonFile<DesignAnnotation[]>(ANNOTATIONS_FILE, []);
    const nextNumber = existing.reduce((max, item) => Math.max(max, item.number), 0) + 1;
    const note: DesignAnnotation = {
      id: `note_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
      number: nextNumber,
      section,
      selector,
      elementText,
      comment,
      xPercent,
      yPx,
      createdAt: new Date().toISOString(),
      resolved: false,
    };
    const updated = [...existing, note];
    writeJsonFileAtomic(ANNOTATIONS_FILE, updated);
    res.status(201).json(note);
  });

  app.patch('/api/annotations/:id', requireAdmin, (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const existing = readJsonFile<DesignAnnotation[]>(ANNOTATIONS_FILE, []);
    const idx = existing.findIndex((item) => item.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Annotation not found.' });
      return;
    }
    const current = existing[idx];
    const nextComment =
      typeof req.body?.comment === 'string' && req.body.comment.trim()
        ? req.body.comment.trim().slice(0, 1000)
        : current.comment;
    const nextResolved =
      typeof req.body?.resolved === 'boolean' ? req.body.resolved : current.resolved;

    const updatedItem: DesignAnnotation = {
      ...current,
      comment: nextComment,
      resolved: nextResolved,
    };
    existing[idx] = updatedItem;
    writeJsonFileAtomic(ANNOTATIONS_FILE, existing);
    res.json(updatedItem);
  });

  app.delete('/api/annotations/:id', requireAdmin, (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const existing = readJsonFile<DesignAnnotation[]>(ANNOTATIONS_FILE, []);
    const filtered = existing.filter((item) => item.id !== id);
    writeJsonFileAtomic(ANNOTATIONS_FILE, filtered);
    res.json({ ok: true });
  });

  app.delete('/api/annotations', requireAdmin, (_req: Request, res: Response) => {
    writeJsonFileAtomic(ANNOTATIONS_FILE, []);
    res.json({ ok: true });
  });

  // --- Reader Inquiries & Waitlist Endpoints ---
  app.post('/api/inquiries', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`inquiry:${ip}`, 10, 60_000 * 5)) {
      res.status(429).json({ error: 'Too many submissions. Please try again shortly.' });
      return;
    }
    const name = String(req.body?.name || '').trim().slice(0, 120);
    const email = String(req.body?.email || '').trim().slice(0, 180);
    const rawTopic = String(req.body?.topic || 'waitlist');
    const topic: ReaderInquiry['topic'] =
      rawTopic === 'press' || rawTopic === 'scholarly' || rawTopic === 'bulk' ? rawTopic : 'waitlist';
    const editionInterest = String(req.body?.editionInterest || '').trim().slice(0, 140);
    const message = String(req.body?.message || '').trim().slice(0, 2000);

    if (!name) {
      res.status(400).json({ error: 'Please enter your name.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const existing = readJsonFile<ReaderInquiry[]>(INQUIRIES_FILE, []);
    const record: ReaderInquiry = {
      id: `inq_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
      name,
      email,
      topic,
      editionInterest: editionInterest || undefined,
      message,
      createdAt: new Date().toISOString(),
    };
    writeJsonFileAtomic(INQUIRIES_FILE, [record, ...existing]);
    res.status(201).json({ id: record.id, message: 'Thank you. Your inquiry has been recorded.' });
  });

  app.get('/api/inquiries', requireAdmin, (_req: Request, res: Response) => {
    const items = readJsonFile<ReaderInquiry[]>(INQUIRIES_FILE, []);
    res.json(items);
  });

  app.delete('/api/inquiries/:id', requireAdmin, (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const items = readJsonFile<ReaderInquiry[]>(INQUIRIES_FILE, []);
    writeJsonFileAtomic(
      INQUIRIES_FILE,
      items.filter((item) => item.id !== id),
    );
    res.json({ ok: true });
  });

  // --- Frontend Serving (Vite middleware in dev, static dist in prod) ---
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const srcAssetsDir = path.resolve(__dirname, 'src/assets');
    app.use(express.static(distDir));
    if (fs.existsSync(srcAssetsDir)) {
      app.use('/src/assets', express.static(srcAssetsDir));
    }
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
