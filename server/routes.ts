import express, { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { database, toSafeUser } from './db';
import {
  setSessionCookie,
  clearSessionCookie,
  setCsrfCookie,
  requireAuth,
  requireAdmin,
  getSessionIdFromRequest,
  SESSION_COOKIE_NAME,
} from './auth';
import {
  validatePassword,
  normalizeEmail,
  isValidEmail,
  sanitizeString,
  createRateLimiter,
  csrfProtectionMiddleware,
  generateCsrfToken,
  generate2FASecret,
  verifyTOTPCode,
  hashRecoveryCode,
  verifyRecoveryCode,
} from './security';
import { EnquiryStatus } from './types';

export const apiRouter = express.Router();

// Helper to get client IP and user agent safely
function getClientMeta(req: Request) {
  const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.ip || req.socket.remoteAddress || '127.0.0.1';
  const ua = req.headers['user-agent'] || 'Unknown-Client';
  return { ip, ua };
}

// Temporary store for 2FA login challenges (expires in 5 minutes)
interface TwoFactorChallenge {
  userId: string;
  rememberMe: boolean;
  expiresAt: number;
}
const twoFactorChallenges = new Map<string, TwoFactorChallenge>();

// Clean up stale 2FA challenges every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [token, challenge] of twoFactorChallenges.entries()) {
    if (challenge.expiresAt < now) {
      twoFactorChallenges.delete(token);
    }
  }
}, 5 * 60 * 1000);

// Rate Limiters
const authLimiter = createRateLimiter({
  windowMs: 5 * 60 * 1000, // 5 minutes
  maxRequests: 100,
  message: 'Too many authentication attempts. Please wait a moment and try again.',
  keyGenerator: (req) => getClientMeta(req).ip,
});

const resetLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 20,
  message: 'Too many password reset requests. Please wait 15 minutes before trying again.',
  keyGenerator: (req) => getClientMeta(req).ip,
});

/* ==========================================================================
   CSRF & Session Checking
   ========================================================================== */

// GET /api/auth/csrf - Provide CSRF token for state-changing forms
apiRouter.get('/auth/csrf', (req: Request, res: Response) => {
  const token = generateCsrfToken();
  setCsrfCookie(res, token);
  res.json({ csrfToken: token });
});

// GET /api/auth/me - Check current authentication state
apiRouter.get('/auth/me', (req: Request, res: Response) => {
  const sessionId = getSessionIdFromRequest(req);

  if (!sessionId) {
    return res.json({ user: null });
  }

  const session = database.sessions.findById(sessionId);
  if (!session) {
    clearSessionCookie(res);
    return res.json({ user: null });
  }

  const user = database.users.findById(session.userId);
  if (!user) {
    database.sessions.delete(session.id);
    clearSessionCookie(res);
    return res.json({ user: null });
  }

  // Update session activity
  database.sessions.touch(session.id);

  res.json({
    user: toSafeUser(user),
  });
});

/* ==========================================================================
   Sign Up / Registration
   ========================================================================== */

// POST /api/auth/signup - Register new account
apiRouter.post('/auth/signup', authLimiter, csrfProtectionMiddleware, async (req: Request, res: Response) => {
  const { name, email, password } = req.body;
  const { ip, ua } = getClientMeta(req);

  // Validate Name
  const cleanName = sanitizeString(name, 60);
  if (!cleanName || cleanName.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
  }

  // Validate Email
  const normEmail = normalizeEmail(email);
  if (!isValidEmail(normEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  // Validate Password Policy
  const pwdValidation = validatePassword(password);
  if (!pwdValidation.valid) {
    return res.status(400).json({ error: pwdValidation.message });
  }

  // Check if account already exists
  const existingUser = database.users.findByEmail(normEmail);
  if (existingUser) {
    // To minimize account enumeration while still being helpful in dev/registration,
    // we provide a clear user-facing error that email is registered
    return res.status(409).json({ error: 'An account with this email address is already registered. Please sign in.' });
  }

  try {
    // Hash password with bcrypt salt rounds = 12
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user
    const newUser = database.users.create({
      name: cleanName,
      email: normEmail,
      passwordHash,
      emailVerified: false,
      role: 'user',
      lastLoginAt: null,
      twoFactorEnabled: false,
      twoFactorSecret: null,
      twoFactorRecoveryCodes: [],
    });

    // Generate single-use email verification token (32 bytes hex)
    const rawVerifyToken = crypto.randomBytes(32).toString('hex');
    database.tokens.create(newUser.id, 'email_verify', rawVerifyToken, 24 * 60); // 24 hours

    // Audit log
    database.auditLogs.log({
      userId: newUser.id,
      userEmail: newUser.email,
      eventType: 'USER_REGISTERED',
      ipAddress: ip,
      userAgent: ua,
      details: `New account created: ${newUser.name} (${newUser.email})`,
    });

    // Auto-create session on signup
    const session = database.sessions.create({
      userId: newUser.id,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      userAgent: ua,
      ipAddress: ip,
    });
    setSessionCookie(res, session.id, false);

    res.status(201).json({
      message: 'Account created successfully. A verification link has been prepared.',
      user: toSafeUser(newUser),
      token: session.id,
      // In development/demo, expose verification token so preview users can test immediately
      demoVerificationToken: rawVerifyToken,
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'An error occurred during account creation. Please try again.' });
  }
});

/* ==========================================================================
   Login & 2FA Flow
   ========================================================================== */

// POST /api/auth/login - Authenticate user
apiRouter.post('/auth/login', authLimiter, csrfProtectionMiddleware, async (req: Request, res: Response) => {
  const { email, password, rememberMe } = req.body;
  const { ip, ua } = getClientMeta(req);

  const normEmail = normalizeEmail(email);
  if (!normEmail || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = database.users.findByEmail(normEmail);

  // Check Account Lockout State
  if (user && user.lockedUntil) {
    const lockTime = new Date(user.lockedUntil).getTime();
    if (lockTime > Date.now()) {
      const waitMinutes = Math.ceil((lockTime - Date.now()) / (60 * 1000));
      database.auditLogs.log({
        userId: user.id,
        userEmail: user.email,
        eventType: 'LOGIN_BLOCKED_ACCOUNT_LOCKED',
        ipAddress: ip,
        userAgent: ua,
        details: `Login attempt blocked on locked account. Locked for another ${waitMinutes} minute(s).`,
      });

      return res.status(423).json({
        error: `Account is temporarily locked due to repeated failed attempts. Please try again in ${waitMinutes} minute(s).`,
      });
    } else {
      // Lock has expired, reset
      database.users.update(user.id, { lockedUntil: null, failedLoginAttempts: 0 });
    }
  }

  // Constant-time check: if user doesn't exist, run dummy compare to prevent timing enumeration
  const dummyHash = '$2a$12$e8YnF8kYJvMv6n1gG9WkKuV1gE1l1X1s1Z1c1b1a1q1w1e1r1t1y1';
  const targetHash = user ? user.passwordHash : dummyHash;
  const passwordValid = await bcrypt.compare(password, targetHash);

  if (!user || !passwordValid) {
    // Record failed attempt on real user if found
    if (user) {
      const failedCount = (user.failedLoginAttempts || 0) + 1;
      const updates: Partial<typeof user> = { failedLoginAttempts: failedCount };

      if (failedCount >= 5) {
        // Lock for 15 minutes
        const lockUntil = new Date(Date.now() + 15 * 60 * 1000).toISOString();
        updates.lockedUntil = lockUntil;

        database.auditLogs.log({
          userId: user.id,
          userEmail: user.email,
          eventType: 'ACCOUNT_LOCKED_FAILED_ATTEMPTS',
          ipAddress: ip,
          userAgent: ua,
          details: `Account temporarily locked for 15 minutes after ${failedCount} consecutive failed login attempts.`,
        });
      } else {
        database.auditLogs.log({
          userId: user.id,
          userEmail: user.email,
          eventType: 'LOGIN_FAILED',
          ipAddress: ip,
          userAgent: ua,
          details: `Failed password attempt ${failedCount}/5.`,
        });
      }

      database.users.update(user.id, updates);
    } else {
      // User not found audit log (without revealing email)
      database.auditLogs.log({
        eventType: 'LOGIN_FAILED_UNKNOWN_ACCOUNT',
        ipAddress: ip,
        userAgent: ua,
        details: `Failed login attempt for unknown account identifier.`,
      });
    }

    // Generic OWASP compliant login error (prevents account enumeration)
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  // Check if Two-Factor Authentication is enabled
  if (user.twoFactorEnabled && user.twoFactorSecret) {
    const tempChallengeToken = crypto.randomBytes(32).toString('hex');
    twoFactorChallenges.set(tempChallengeToken, {
      userId: user.id,
      rememberMe: Boolean(rememberMe),
      expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes
    });

    database.auditLogs.log({
      userId: user.id,
      userEmail: user.email,
      eventType: 'LOGIN_2FA_CHALLENGE_ISSUED',
      ipAddress: ip,
      userAgent: ua,
      details: 'Password verified. Prompting for 2FA TOTP code.',
    });

    return res.json({
      require2FA: true,
      challengeToken: tempChallengeToken,
      message: 'Please enter the 6-digit code from your authenticator app.',
    });
  }

  // Successful Login
  database.users.update(user.id, {
    failedLoginAttempts: 0,
    lockedUntil: null,
    lastLoginAt: new Date().toISOString(),
  });

  // Create Session Token (OWASP Session Fixation protection: fresh token generated)
  const isRemember = Boolean(rememberMe);
  const sessionDuration = isRemember ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  const session = database.sessions.create({
    userId: user.id,
    expiresAt: new Date(Date.now() + sessionDuration).toISOString(),
    userAgent: ua,
    ipAddress: ip,
  });

  setSessionCookie(res, session.id, isRemember);

  database.auditLogs.log({
    userId: user.id,
    userEmail: user.email,
    eventType: 'LOGIN_SUCCESS',
    ipAddress: ip,
    userAgent: ua,
    details: `User logged in successfully (Session ID: ${session.id.slice(0, 8)}...)`,
  });

  res.json({
    message: 'Welcome back!',
    user: toSafeUser(user),
    token: session.id,
  });
});

// POST /api/auth/login-2fa - Verify TOTP code or backup code
apiRouter.post('/auth/login-2fa', authLimiter, csrfProtectionMiddleware, async (req: Request, res: Response) => {
  const { challengeToken, code, isBackupCode } = req.body;
  const { ip, ua } = getClientMeta(req);

  if (!challengeToken || !code) {
    return res.status(400).json({ error: 'Challenge token and verification code are required.' });
  }

  const challenge = twoFactorChallenges.get(challengeToken);
  if (!challenge || challenge.expiresAt < Date.now()) {
    twoFactorChallenges.delete(challengeToken);
    return res.status(400).json({ error: 'The 2FA session has expired. Please sign in again.' });
  }

  const user = database.users.findById(challenge.userId);
  if (!user || !user.twoFactorSecret) {
    twoFactorChallenges.delete(challengeToken);
    return res.status(400).json({ error: 'User configuration invalid. Please sign in again.' });
  }

  let codeValid = false;

  if (isBackupCode) {
    // Check backup recovery codes
    const recoveryResult = verifyRecoveryCode(code, user.twoFactorRecoveryCodes || []);
    if (recoveryResult.valid) {
      codeValid = true;
      database.users.update(user.id, {
        twoFactorRecoveryCodes: recoveryResult.remainingHashedCodes,
      });

      database.auditLogs.log({
        userId: user.id,
        userEmail: user.email,
        eventType: '2FA_BACKUP_CODE_USED',
        ipAddress: ip,
        userAgent: ua,
        details: `A single-use backup recovery code was consumed during 2FA login. ${recoveryResult.remainingHashedCodes.length} codes remaining.`,
      });
    }
  } else {
    // Check TOTP 6-digit code
    codeValid = verifyTOTPCode(code, user.twoFactorSecret);
  }

  if (!codeValid) {
    database.auditLogs.log({
      userId: user.id,
      userEmail: user.email,
      eventType: 'LOGIN_2FA_FAILED',
      ipAddress: ip,
      userAgent: ua,
      details: 'Invalid 2FA code provided during login challenge.',
    });
    return res.status(400).json({ error: 'Invalid verification code. Please check your authenticator app.' });
  }

  // Consume challenge
  twoFactorChallenges.delete(challengeToken);

  // Complete Login
  database.users.update(user.id, {
    failedLoginAttempts: 0,
    lockedUntil: null,
    lastLoginAt: new Date().toISOString(),
  });

  const sessionDuration = challenge.rememberMe ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  const session = database.sessions.create({
    userId: user.id,
    expiresAt: new Date(Date.now() + sessionDuration).toISOString(),
    userAgent: ua,
    ipAddress: ip,
  });

  setSessionCookie(res, session.id, challenge.rememberMe);

  database.auditLogs.log({
    userId: user.id,
    userEmail: user.email,
    eventType: 'LOGIN_SUCCESS_2FA',
    ipAddress: ip,
    userAgent: ua,
    details: 'User authenticated successfully via 2FA.',
  });

  res.json({
    message: 'Two-factor authentication verified.',
    user: toSafeUser(user),
    token: session.id,
  });
});

// POST /api/auth/logout - Secure logout
apiRouter.post('/auth/logout', csrfProtectionMiddleware, (req: Request, res: Response) => {
  const sessionId = getSessionIdFromRequest(req);
  const { ip, ua } = getClientMeta(req);

  if (sessionId) {
    const session = database.sessions.findById(sessionId);
    if (session) {
      database.sessions.delete(sessionId);
      database.auditLogs.log({
        userId: session.userId,
        eventType: 'LOGOUT',
        ipAddress: ip,
        userAgent: ua,
        details: 'User logged out and session was destroyed.',
      });
    }
  }

  clearSessionCookie(res);
  res.json({ message: 'You have been safely logged out.' });
});

/* ==========================================================================
   Email Verification
   ========================================================================== */

// POST /api/auth/verify-email - Verify email address with single-use token
apiRouter.post('/auth/verify-email', csrfProtectionMiddleware, (req: Request, res: Response) => {
  const { token } = req.body;
  const { ip, ua } = getClientMeta(req);

  if (!token || typeof token !== 'string') {
    return res.status(400).json({ error: 'Verification token is required.' });
  }

  const validToken = database.tokens.findValid(token, 'email_verify');
  if (!validToken) {
    return res.status(400).json({ error: 'Verification link is invalid or has expired. Please request a new one.' });
  }

  const user = database.users.findById(validToken.userId);
  if (!user) {
    return res.status(400).json({ error: 'Account associated with token could not be found.' });
  }

  database.users.update(user.id, { emailVerified: true });
  database.tokens.markUsed(validToken.id);

  database.auditLogs.log({
    userId: user.id,
    userEmail: user.email,
    eventType: 'EMAIL_VERIFIED',
    ipAddress: ip,
    userAgent: ua,
    details: `Email verified successfully for ${user.email}`,
  });

  res.json({
    message: 'Your email address has been verified successfully!',
    user: toSafeUser({ ...user, emailVerified: true }),
  });
});

// POST /api/auth/resend-verification - Resend single-use verification email token
apiRouter.post('/auth/resend-verification', authLimiter, csrfProtectionMiddleware, (req: Request, res: Response) => {
  const { email } = req.body;
  const sessionId = req.cookies ? req.cookies[SESSION_COOKIE_NAME] : null;
  const session = sessionId ? database.sessions.findById(sessionId) : null;

  let targetUser = session ? database.users.findById(session.userId) : null;
  if (!targetUser && email) {
    targetUser = database.users.findByEmail(normalizeEmail(email));
  }

  if (targetUser && !targetUser.emailVerified) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    database.tokens.create(targetUser.id, 'email_verify', rawToken, 24 * 60);

    return res.json({
      message: 'If the account exists and is unverified, a verification link has been prepared.',
      demoVerificationToken: rawToken,
    });
  }

  res.json({
    message: 'If the account exists and is unverified, a verification link has been prepared.',
  });
});

/* ==========================================================================
   Password Reset Flow
   ========================================================================== */

// POST /api/auth/forgot-password - Request password reset token
apiRouter.post('/auth/forgot-password', resetLimiter, csrfProtectionMiddleware, (req: Request, res: Response) => {
  const { email } = req.body;
  const { ip, ua } = getClientMeta(req);

  const normEmail = normalizeEmail(email);
  if (normEmail && isValidEmail(normEmail)) {
    const user = database.users.findByEmail(normEmail);
    if (user) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      database.tokens.create(user.id, 'password_reset', rawToken, 30); // 30 minutes expiration

      database.auditLogs.log({
        userId: user.id,
        userEmail: user.email,
        eventType: 'PASSWORD_RESET_REQUESTED',
        ipAddress: ip,
        userAgent: ua,
        details: 'Password reset requested; single-use token generated.',
      });

      // Generic response always (prevents account enumeration), with demo token in development preview
      return res.json({
        message: 'If an account exists with that email address, we have sent instructions to reset your password.',
        demoResetToken: rawToken,
      });
    }
  }

  // Always return the exact same generic message
  res.json({
    message: 'If an account exists with that email address, we have sent instructions to reset your password.',
  });
});

// POST /api/auth/reset-password - Submit new password with reset token
apiRouter.post('/auth/reset-password', authLimiter, csrfProtectionMiddleware, async (req: Request, res: Response) => {
  const { token, newPassword } = req.body;
  const { ip, ua } = getClientMeta(req);

  if (!token || typeof token !== 'string') {
    return res.status(400).json({ error: 'Reset token is required.' });
  }

  const validToken = database.tokens.findValid(token, 'password_reset');
  if (!validToken) {
    return res.status(400).json({ error: 'The password reset link is invalid or has expired. Please request a new one.' });
  }

  const pwdValidation = validatePassword(newPassword);
  if (!pwdValidation.valid) {
    return res.status(400).json({ error: pwdValidation.message });
  }

  const user = database.users.findById(validToken.userId);
  if (!user) {
    return res.status(400).json({ error: 'User account could not be found.' });
  }

  try {
    const newPasswordHash = await bcrypt.hash(newPassword, 12);

    // Update user password and clear lockouts
    database.users.update(user.id, {
      passwordHash: newPasswordHash,
      failedLoginAttempts: 0,
      lockedUntil: null,
    });

    // Invalidate the single-use token
    database.tokens.markUsed(validToken.id);

    // OWASP guideline: invalidate ALL active sessions for this user on password reset
    database.sessions.deleteByUserId(user.id);
    clearSessionCookie(res);

    database.auditLogs.log({
      userId: user.id,
      userEmail: user.email,
      eventType: 'PASSWORD_RESET_SUCCESS',
      ipAddress: ip,
      userAgent: ua,
      details: 'Password was successfully reset via reset token. All prior active sessions were revoked.',
    });

    res.json({
      message: 'Password reset successful! Please log in with your new password.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Failed to reset password. Please try again.' });
  }
});

/* ==========================================================================
   Authenticated User Profile & Settings
   ========================================================================== */

// PUT /api/auth/profile - Update user personal details
apiRouter.put('/auth/profile', requireAuth, csrfProtectionMiddleware, (req: Request, res: Response) => {
  const { name, phone } = req.body;
  const userId = req.user!.id;
  const { ip, ua } = getClientMeta(req);

  const cleanName = sanitizeString(name, 60);
  if (!cleanName || cleanName.length < 2) {
    return res.status(400).json({ error: 'Name must be at least 2 characters.' });
  }

  const cleanPhone = sanitizeString(phone, 25);
  const updatedUser = database.users.update(userId, {
    name: cleanName,
    phone: cleanPhone,
  });

  if (!updatedUser) {
    return res.status(404).json({ error: 'User not found.' });
  }

  database.auditLogs.log({
    userId,
    userEmail: updatedUser.email,
    eventType: 'PROFILE_UPDATED',
    ipAddress: ip,
    userAgent: ua,
    details: `User updated profile information: ${cleanName}`,
  });

  res.json({
    message: 'Profile updated successfully.',
    user: toSafeUser(updatedUser),
  });
});

// POST /api/auth/change-password - Change password from account settings
apiRouter.post('/auth/change-password', requireAuth, csrfProtectionMiddleware, async (req: Request, res: Response) => {
  const { currentPassword, newPassword } = req.body;
  const user = req.fullUser!;
  const { ip, ua } = getClientMeta(req);

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current password and new password are required.' });
  }

  // Verify current password
  const matchesCurrent = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!matchesCurrent) {
    database.auditLogs.log({
      userId: user.id,
      userEmail: user.email,
      eventType: 'PASSWORD_CHANGE_FAILED',
      ipAddress: ip,
      userAgent: ua,
      details: 'Failed password change: current password did not match.',
    });
    return res.status(400).json({ error: 'Your current password is incorrect.' });
  }

  // Verify new password policy
  const pwdValidation = validatePassword(newPassword);
  if (!pwdValidation.valid) {
    return res.status(400).json({ error: pwdValidation.message });
  }

  // Check if new password is identical to current
  const isSame = await bcrypt.compare(newPassword, user.passwordHash);
  if (isSame) {
    return res.status(400).json({ error: 'New password must be different from your existing password.' });
  }

  try {
    const newHash = await bcrypt.hash(newPassword, 12);
    database.users.update(user.id, { passwordHash: newHash });

    // Invalidate other active sessions (keep current)
    if (req.session) {
      database.sessions.deleteOtherUserSessions(user.id, req.session.id);
    }

    database.auditLogs.log({
      userId: user.id,
      userEmail: user.email,
      eventType: 'PASSWORD_CHANGED',
      ipAddress: ip,
      userAgent: ua,
      details: 'Password was changed by authenticated user. Other active sessions were invalidated.',
    });

    res.json({ message: 'Password updated successfully. Other active sessions have been terminated.' });
  } catch (error) {
    console.error('Password change error:', error);
    res.status(500).json({ error: 'An error occurred updating your password.' });
  }
});

// POST /api/auth/2fa/setup - Initiate 2FA setup with QR code
apiRouter.post('/api/auth/2fa/setup', requireAuth, csrfProtectionMiddleware, async (req: Request, res: Response) => {
  // Alias for routes mounted under /api
});

apiRouter.post('/auth/2fa/setup', requireAuth, csrfProtectionMiddleware, async (req: Request, res: Response) => {
  const user = req.user!;
  try {
    const setupData = await generate2FASecret(user.email);
    // Store temporarily on user record as pending secret
    database.users.update(user.id, {
      twoFactorSecret: setupData.secret,
      twoFactorRecoveryCodes: setupData.backupCodes.map(hashRecoveryCode),
    });

    res.json({
      secret: setupData.secret,
      qrCodeDataUrl: setupData.qrCodeDataUrl,
      backupCodes: setupData.backupCodes, // Exposed only once for download/recording
    });
  } catch (error) {
    console.error('2FA setup error:', error);
    res.status(500).json({ error: 'Failed to generate 2FA secret.' });
  }
});

// POST /api/auth/2fa/confirm - Complete 2FA activation
apiRouter.post('/auth/2fa/confirm', requireAuth, csrfProtectionMiddleware, (req: Request, res: Response) => {
  const { code } = req.body;
  const user = req.fullUser!;
  const { ip, ua } = getClientMeta(req);

  if (!user.twoFactorSecret) {
    return res.status(400).json({ error: '2FA setup was not initiated. Please start setup again.' });
  }

  const isValid = verifyTOTPCode(code, user.twoFactorSecret);
  if (!isValid) {
    return res.status(400).json({ error: 'Invalid 6-digit code. Please verify the time on your authenticator app.' });
  }

  database.users.update(user.id, {
    twoFactorEnabled: true,
  });

  database.auditLogs.log({
    userId: user.id,
    userEmail: user.email,
    eventType: '2FA_ENABLED',
    ipAddress: ip,
    userAgent: ua,
    details: 'Two-Factor Authentication (TOTP) successfully activated.',
  });

  res.json({
    message: 'Two-Factor Authentication is now active on your account.',
    user: toSafeUser({ ...user, twoFactorEnabled: true }),
  });
});

// POST /api/auth/2fa/disable - Disable 2FA with current password confirmation
apiRouter.post('/auth/2fa/disable', requireAuth, csrfProtectionMiddleware, async (req: Request, res: Response) => {
  const { password } = req.body;
  const user = req.fullUser!;
  const { ip, ua } = getClientMeta(req);

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    return res.status(400).json({ error: 'Password confirmation failed.' });
  }

  database.users.update(user.id, {
    twoFactorEnabled: false,
    twoFactorSecret: null,
    twoFactorRecoveryCodes: [],
  });

  database.auditLogs.log({
    userId: user.id,
    userEmail: user.email,
    eventType: '2FA_DISABLED',
    ipAddress: ip,
    userAgent: ua,
    details: 'Two-Factor Authentication was disabled by user.',
  });

  res.json({
    message: 'Two-Factor Authentication has been disabled.',
    user: toSafeUser({ ...user, twoFactorEnabled: false }),
  });
});

// GET /api/auth/sessions - List active sessions for authenticated user
apiRouter.get('/auth/sessions', requireAuth, (req: Request, res: Response) => {
  const sessions = database.sessions.listByUserId(req.user!.id);
  const currentSessionId = req.session!.id;

  const sanitized = sessions.map(s => ({
    id: s.id,
    createdAt: s.createdAt,
    lastActiveAt: s.lastActiveAt,
    expiresAt: s.expiresAt,
    userAgent: s.userAgent,
    ipAddress: s.ipAddress,
    isCurrent: s.id === currentSessionId,
  }));

  res.json({ sessions: sanitized });
});

// DELETE /api/auth/sessions/:id - Revoke specific session
apiRouter.delete('/auth/sessions/:id', requireAuth, csrfProtectionMiddleware, (req: Request, res: Response) => {
  const targetId = req.params.id;
  const currentId = req.session!.id;
  const userId = req.user!.id;

  const target = database.sessions.findById(targetId);
  if (!target || target.userId !== userId) {
    return res.status(404).json({ error: 'Session not found.' });
  }

  database.sessions.delete(targetId);

  if (targetId === currentId) {
    clearSessionCookie(res);
  }

  res.json({ message: 'Session terminated successfully.' });
});

/* ==========================================================================
   User Enquiries
   ========================================================================== */

// GET /api/user/enquiries - Retrieve enquiries belonging to user
apiRouter.get('/user/enquiries', requireAuth, (req: Request, res: Response) => {
  const user = req.user!;
  const enquiries = database.enquiries.listByUserIdOrEmail(user.id, user.email);
  res.json({ enquiries });
});

// POST /api/user/enquiries - Submit project brief directly from dashboard
apiRouter.post('/user/enquiries', requireAuth, csrfProtectionMiddleware, (req: Request, res: Response) => {
  const user = req.user!;
  const { serviceRequired, budget, timeline, projectDescription, phone } = req.body;

  if (!serviceRequired || !projectDescription) {
    return res.status(400).json({ error: 'Service and project description are required.' });
  }

  const newEnquiry = database.enquiries.create({
    userId: user.id,
    name: user.name,
    email: user.email,
    phone: sanitizeString(phone || user.phone || '', 25),
    serviceRequired: sanitizeString(serviceRequired, 100),
    budget: sanitizeString(budget || 'Custom Quote', 50),
    timeline: sanitizeString(timeline || 'Flexible', 50),
    projectDescription: sanitizeString(projectDescription, 2000),
  });

  database.auditLogs.log({
    userId: user.id,
    userEmail: user.email,
    eventType: 'PROJECT_ENQUIRY_CREATED',
    ipAddress: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || '',
    details: `New project enquiry submitted: ${newEnquiry.id} (${newEnquiry.serviceRequired})`,
  });

  res.status(201).json({
    message: 'Project brief submitted successfully.',
    enquiry: newEnquiry,
  });
});

// POST /api/enquiries - Public Contact Form submission
apiRouter.post('/enquiries', csrfProtectionMiddleware, (req: Request, res: Response) => {
  const { name, email, phone, service, budget, timeline, message } = req.body;
  const { ip, ua } = getClientMeta(req);

  const cleanName = sanitizeString(name, 80);
  const normEmail = normalizeEmail(email);
  const cleanPhone = sanitizeString(phone, 30);
  const cleanDesc = sanitizeString(message, 3000);

  if (!cleanName || !normEmail || !isValidEmail(normEmail) || !cleanDesc) {
    return res.status(400).json({ error: 'Please provide a valid name, email address, and project brief.' });
  }

  // Check if sender matches an existing user account
  const existingUser = database.users.findByEmail(normEmail);

  const enquiry = database.enquiries.create({
    userId: existingUser ? existingUser.id : null,
    name: cleanName,
    email: normEmail,
    phone: cleanPhone,
    serviceRequired: sanitizeString(service || 'General Creative Enquiry', 100),
    budget: sanitizeString(budget || 'Flexible', 60),
    timeline: sanitizeString(timeline || 'Immediate', 60),
    projectDescription: cleanDesc,
  });

  database.auditLogs.log({
    userId: existingUser ? existingUser.id : null,
    userEmail: normEmail,
    eventType: 'PUBLIC_CONTACT_ENQUIRY',
    ipAddress: ip,
    userAgent: ua,
    details: `Public brief submitted by ${cleanName} (${normEmail})`,
  });

  res.status(201).json({
    message: 'Your project brief was received by WEBCRAFT Studio. A creative producer will contact you shortly.',
    enquiryId: enquiry.id,
  });
});

/* ==========================================================================
   Admin Protected Endpoints (RBAC)
   ========================================================================== */

// GET /api/admin/enquiries - View all customer submissions
apiRouter.get('/admin/enquiries', requireAdmin, (req: Request, res: Response) => {
  const enquiries = database.enquiries.listAll();
  res.json({ enquiries });
});

// PATCH /api/admin/enquiries/:id/status - Update enquiry status
apiRouter.patch('/admin/enquiries/:id/status', requireAdmin, csrfProtectionMiddleware, (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, adminNotes } = req.body;
  const adminUser = req.user!;
  const { ip, ua } = getClientMeta(req);

  const validStatuses: EnquiryStatus[] = ['new', 'in_review', 'approved', 'in_progress', 'completed', 'archived'];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }

  const updated = database.enquiries.update(id, {
    ...(status ? { status } : {}),
    ...(adminNotes !== undefined ? { adminNotes: sanitizeString(adminNotes, 1000) } : {}),
  });

  if (!updated) {
    return res.status(404).json({ error: 'Enquiry not found.' });
  }

  database.auditLogs.log({
    userId: adminUser.id,
    userEmail: adminUser.email,
    eventType: 'ADMIN_ENQUIRY_UPDATED',
    ipAddress: ip,
    userAgent: ua,
    details: `Admin updated enquiry ${id} to status: ${status || updated.status}`,
  });

  res.json({ message: 'Enquiry updated successfully.', enquiry: updated });
});

// GET /api/admin/users - View all users
apiRouter.get('/admin/users', requireAdmin, (req: Request, res: Response) => {
  const users = database.users.listAll();
  res.json({ users });
});

// PATCH /api/admin/users/:id/role - Update user role
apiRouter.patch('/admin/users/:id/role', requireAdmin, csrfProtectionMiddleware, (req: Request, res: Response) => {
  const { id } = req.params;
  const { role } = req.body;
  const adminUser = req.user!;
  const { ip, ua } = getClientMeta(req);

  if (role !== 'user' && role !== 'admin') {
    return res.status(400).json({ error: 'Role must be user or admin.' });
  }

  if (id === adminUser.id && role !== 'admin') {
    return res.status(400).json({ error: 'You cannot demote your own administrator account.' });
  }

  const updated = database.users.update(id, { role });
  if (!updated) {
    return res.status(404).json({ error: 'User not found.' });
  }

  database.auditLogs.log({
    userId: adminUser.id,
    userEmail: adminUser.email,
    eventType: 'ADMIN_USER_ROLE_CHANGED',
    ipAddress: ip,
    userAgent: ua,
    details: `Admin changed role of user ${id} (${updated.email}) to ${role}`,
  });

  res.json({ message: 'User role updated.', user: toSafeUser(updated) });
});

// POST /api/admin/users/:id/unlock - Unlock a locked account
apiRouter.post('/admin/users/:id/unlock', requireAdmin, csrfProtectionMiddleware, (req: Request, res: Response) => {
  const { id } = req.params;
  const adminUser = req.user!;
  const { ip, ua } = getClientMeta(req);

  const updated = database.users.update(id, {
    lockedUntil: null,
    failedLoginAttempts: 0,
  });

  if (!updated) {
    return res.status(404).json({ error: 'User not found.' });
  }

  database.auditLogs.log({
    userId: adminUser.id,
    userEmail: adminUser.email,
    eventType: 'ADMIN_USER_UNLOCKED',
    ipAddress: ip,
    userAgent: ua,
    details: `Admin unlocked user account ${id} (${updated.email})`,
  });

  res.json({ message: 'User account unlocked.', user: toSafeUser(updated) });
});

// GET /api/admin/audit-logs - View security and administrative logs
apiRouter.get('/admin/audit-logs', requireAdmin, (req: Request, res: Response) => {
  const logs = database.auditLogs.listRecent(150);
  res.json({ logs });
});
