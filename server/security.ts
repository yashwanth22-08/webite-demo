import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import QRCode from 'qrcode';

// Base32 RFC 4648 alphabet for TOTP secrets
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function generateBase32Secret(length: number = 20): string {
  const bytes = crypto.randomBytes(length);
  let result = '';
  for (let i = 0; i < bytes.length; i++) {
    result += BASE32_ALPHABET[bytes[i] % 32];
  }
  return result;
}

function base32ToBuffer(base32Str: string): Buffer {
  const clean = base32Str.toUpperCase().replace(/=+$/, '');
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];

  for (let i = 0; i < clean.length; i++) {
    const idx = BASE32_ALPHABET.indexOf(clean[i]);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

function computeTOTP(secretBuffer: Buffer, counter: number): string {
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(counter), 0);
  const hmac = crypto.createHmac('sha1', secretBuffer).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code = (
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff)
  ) % 1000000;
  return code.toString().padStart(6, '0');
}

// Common weak passwords to reject
const BANNED_PASSWORDS = new Set([
  'password',
  'password123',
  '12345678',
  '123456789',
  'qwerty123',
  'admin123',
  'admin1234',
  'webcraft123',
  'welcome123',
  'letmein123',
  'changeme123',
]);

/**
 * Validate password strength
 */
export function validatePassword(password: string): { valid: boolean; message?: string } {
  if (typeof password !== 'string') {
    return { valid: false, message: 'Password is required.' };
  }
  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters in length.' };
  }
  if (password.length > 128) {
    return { valid: false, message: 'Password cannot exceed 128 characters.' };
  }
  if (BANNED_PASSWORDS.has(password.toLowerCase())) {
    return { valid: false, message: 'This password is too common or easily guessable. Please choose a stronger passphrase.' };
  }

  // Encourage mixed characters
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  const diversityScore = [hasUpper, hasLower, hasNumber, hasSpecial].filter(Boolean).length;
  if (diversityScore < 2) {
    return { valid: false, message: 'Password must contain at least two of the following: uppercase, lowercase, numbers, or symbols.' };
  }

  return { valid: true };
}

/**
 * Email validation & normalization
 */
export function normalizeEmail(email: string): string {
  if (typeof email !== 'string') return '';
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  if (email.length > 254) return false;
  // RFC 5322 standard compliant regex
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  return emailRegex.test(email);
}

/**
 * String sanitizer to prevent XSS
 */
export function sanitizeString(val: unknown, maxLength: number = 255): string {
  if (typeof val !== 'string') return '';
  return val
    .trim()
    .replace(/[<>]/g, '') // remove HTML tag characters
    .slice(0, maxLength);
}

/**
 * In-memory sliding-window Rate Limiter
 */
interface RateLimitRecord {
  timestamps: number[];
}

const rateLimitStore = new Map<string, RateLimitRecord>();

// Clean up stale rate limit entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  const expiry = 15 * 60 * 1000;
  for (const [key, record] of rateLimitStore.entries()) {
    record.timestamps = record.timestamps.filter(ts => now - ts < expiry);
    if (record.timestamps.length === 0) {
      rateLimitStore.delete(key);
    }
  }
}, 5 * 60 * 1000);

export function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
  message?: string;
  keyGenerator?: (req: Request) => string;
}) {
  const { windowMs, maxRequests, message = 'Too many requests. Please try again later.' } = options;
  const keyGen = options.keyGenerator || ((req: Request) => req.ip || req.socket.remoteAddress || 'unknown-ip');

  return (req: Request, res: Response, next: NextFunction) => {
    const key = keyGen(req);
    const now = Date.now();
    let record = rateLimitStore.get(key);

    if (!record) {
      record = { timestamps: [] };
      rateLimitStore.set(key, record);
    }

    // Keep only timestamps within window
    record.timestamps = record.timestamps.filter(ts => now - ts < windowMs);

    if (record.timestamps.length >= maxRequests) {
      const oldest = record.timestamps[0];
      const retryAfterSec = Math.ceil((oldest + windowMs - now) / 1000);
      res.setHeader('Retry-After', retryAfterSec.toString());
      return res.status(429).json({
        error: message,
        retryAfter: retryAfterSec,
      });
    }

    record.timestamps.push(now);
    next();
  };
}

/**
 * Security Headers Middleware (OWASP recommended)
 */
export function securityHeadersMiddleware(req: Request, res: Response, next: NextFunction): void {
  // Prevent MIME-sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');

  // Referrer Policy
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  // HSTS (Strict-Transport-Security) for HTTPS
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

  // Permissions Policy (formerly Feature-Policy)
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');

  // Content-Security-Policy (allows AI Studio preview iframes + Google fonts)
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; " +
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'; " +
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
    "font-src 'self' https://fonts.gstatic.com data:; " +
    "img-src 'self' data: https:; " +
    "connect-src 'self' ws: wss:; " +
    "frame-ancestors 'self' https://*.google.com https://*.run.app https://ai.studio;"
  );

  // X-Frame-Options is replaced by frame-ancestors in CSP, but include for legacy
  // Avoid setting DENY so that preview in AI Studio iframe is unobstructed
  next();
}

/**
 * CSRF Protection
 */
const CSRF_COOKIE_NAME = 'webcraft_csrf_token';
const activeCsrfTokens = new Set<string>();

export function generateCsrfToken(): string {
  const token = crypto.randomBytes(24).toString('hex');
  activeCsrfTokens.add(token);
  // Keep active set bounded
  if (activeCsrfTokens.size > 2000) {
    const oldest = activeCsrfTokens.values().next().value;
    if (oldest) activeCsrfTokens.delete(oldest);
  }
  return token;
}

export function csrfProtectionMiddleware(req: Request, res: Response, next: NextFunction) {
  // Skip CSRF check for safe idempotent HTTP methods
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  const cookieToken = req.cookies ? req.cookies[CSRF_COOKIE_NAME] : null;
  const headerToken = (req.headers['x-csrf-token'] as string) || (req.body && req.body._csrf);

  // 1. If header matches cookie, standard double-submit verification passes
  if (cookieToken && headerToken && cookieToken === headerToken) {
    return next();
  }

  // 2. If cookie was blocked/omitted by third-party iframe sandbox, verify token was issued by server
  if (headerToken && activeCsrfTokens.has(headerToken)) {
    return next();
  }

  // 3. Authenticated requests with Bearer session token are inherently immune to browser CSRF
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    return next();
  }

  return res.status(403).json({
    error: 'Invalid or missing CSRF token. Please refresh the page and try again.',
    code: 'CSRF_INVALID',
  });
}

/**
 * 2FA (TOTP) Helpers
 */
export async function generate2FASecret(email: string): Promise<{ secret: string; otpauthUrl: string; qrCodeDataUrl: string; backupCodes: string[] }> {
  const secret = generateBase32Secret(20);
  const encodedEmail = encodeURIComponent(email);
  const otpauthUrl = `otpauth://totp/WEBCRAFT:${encodedEmail}?secret=${secret}&issuer=WEBCRAFT%20Studio&algorithm=SHA1&digits=6&period=30`;
  
  const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl, {
    margin: 1,
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
  });

  // Generate 8 backup recovery codes (format: ABCD-1234)
  const backupCodes: string[] = [];
  for (let i = 0; i < 8; i++) {
    const raw = crypto.randomBytes(4).toString('hex').toUpperCase();
    backupCodes.push(`${raw.slice(0, 4)}-${raw.slice(4, 8)}`);
  }

  return {
    secret,
    otpauthUrl,
    qrCodeDataUrl,
    backupCodes,
  };
}

export function verifyTOTPCode(token: string, secret: string): boolean {
  try {
    const cleanToken = token.trim();
    if (!/^\d{6}$/.test(cleanToken)) return false;

    const secretBuffer = base32ToBuffer(secret);
    const currentCounter = Math.floor(Date.now() / 1000 / 30);

    // Check +/- 1 step window (30 seconds before, now, 30 seconds after) to account for clock skew
    for (let step = -1; step <= 1; step++) {
      const generated = computeTOTP(secretBuffer, currentCounter + step);
      if (crypto.timingSafeEqual(Buffer.from(generated), Buffer.from(cleanToken))) {
        return true;
      }
    }
    return false;
  } catch {
    return false;
  }
}

export function hashRecoveryCode(code: string): string {
  return crypto.createHash('sha256').update(code.trim().toUpperCase()).digest('hex');
}

export function verifyRecoveryCode(enteredCode: string, hashedCodes: string[]): { valid: boolean; remainingHashedCodes: string[] } {
  const enteredHash = hashRecoveryCode(enteredCode);
  const idx = hashedCodes.indexOf(enteredHash);
  if (idx !== -1) {
    const remaining = [...hashedCodes];
    remaining.splice(idx, 1);
    return { valid: true, remainingHashedCodes: remaining };
  }
  return { valid: false, remainingHashedCodes: hashedCodes };
}
