import { Request, Response, NextFunction } from 'express';
import { database, toSafeUser } from './db';
import { User, Session, SafeUser } from './types';

export const SESSION_COOKIE_NAME = 'webcraft_session_token';
export const CSRF_COOKIE_NAME = 'webcraft_csrf_token';

// Extend Express Request to include authenticated user and session
declare global {
  namespace Express {
    interface Request {
      user?: SafeUser;
      fullUser?: User;
      session?: Session;
    }
  }
}

export function isSecureEnvironment(): boolean {
  return true; // Cloud Run / AI Studio preview runs behind HTTPS reverse proxy
}

export function getSessionIdFromRequest(req: Request): string | null {
  // 1. Authorization: Bearer <token> (works in cross-site iframes even when third-party cookies are blocked)
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  // 2. Fallback to HttpOnly session cookie
  if (req.cookies && req.cookies[SESSION_COOKIE_NAME]) {
    return req.cookies[SESSION_COOKIE_NAME];
  }
  return null;
}

export function setSessionCookie(res: Response, token: string, rememberMe: boolean = false): void {
  const maxAge = rememberMe 
    ? 7 * 24 * 60 * 60 * 1000  // 7 days
    : 24 * 60 * 60 * 1000;     // 24 hours

  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true, // Prevents JavaScript document.cookie access (mitigates XSS extraction)
    secure: true,
    sameSite: 'none', // Allows session cookies inside AI Studio iframe preview
    path: '/',
    maxAge,
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    path: '/',
  });
}

export function setCsrfCookie(res: Response, token: string): void {
  res.cookie(CSRF_COOKIE_NAME, token, {
    httpOnly: false, // Frontend reads this to include in X-CSRF-Token request headers
    secure: true,
    sameSite: 'none', // Allows CSRF cookie inside iframe preview
    path: '/',
    maxAge: 24 * 60 * 60 * 1000,
  });
}

/**
 * Authentication Middleware
 * Validates session token, checks inactivity timeout, and attaches user to request
 */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const sessionId = getSessionIdFromRequest(req);

  if (!sessionId || typeof sessionId !== 'string') {
    return res.status(401).json({
      error: 'Authentication required. Please log in to continue.',
      code: 'AUTH_REQUIRED',
    });
  }

  const session = database.sessions.findById(sessionId);
  if (!session) {
    clearSessionCookie(res);
    return res.status(401).json({
      error: 'Your session has expired or was terminated. Please log in again.',
      code: 'SESSION_EXPIRED',
    });
  }

  // Check prolonged inactivity (e.g. 2 hours of inactivity)
  const lastActive = new Date(session.lastActiveAt).getTime();
  const inactivityLimit = 2 * 60 * 60 * 1000; // 2 hours
  if (Date.now() - lastActive > inactivityLimit) {
    database.sessions.delete(session.id);
    clearSessionCookie(res);
    return res.status(401).json({
      error: 'You were logged out due to inactivity for security.',
      code: 'INACTIVITY_TIMEOUT',
    });
  }

  const user = database.users.findById(session.userId);
  if (!user) {
    database.sessions.delete(session.id);
    clearSessionCookie(res);
    return res.status(401).json({
      error: 'User account not found.',
      code: 'USER_NOT_FOUND',
    });
  }

  // Touch session to update lastActiveAt
  database.sessions.touch(session.id);

  req.user = toSafeUser(user);
  req.fullUser = user;
  req.session = session;

  next();
}

/**
 * Role-Based Access Control (RBAC) Admin Middleware
 * Enforces that user is authenticated AND has 'admin' role
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (!req.user || req.user.role !== 'admin') {
      database.auditLogs.log({
        userId: req.user?.id,
        userEmail: req.user?.email,
        eventType: 'UNAUTHORIZED_ADMIN_ACCESS_ATTEMPT',
        ipAddress: req.ip || req.socket.remoteAddress || 'unknown',
        userAgent: req.headers['user-agent'] || 'unknown',
        details: `Access denied for user role: ${req.user?.role || 'none'} on ${req.originalUrl}`,
      });

      return res.status(403).json({
        error: 'Access denied. Administrative privileges are required.',
        code: 'ADMIN_FORBIDDEN',
      });
    }

    next();
  });
}
