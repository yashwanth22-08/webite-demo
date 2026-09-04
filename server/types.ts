export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string; // Normalized lowercase
  passwordHash: string;
  emailVerified: boolean;
  role: UserRole;
  createdAt: string;
  lastLoginAt: string | null;
  failedLoginAttempts: number;
  lockedUntil: string | null;
  twoFactorEnabled: boolean;
  twoFactorSecret: string | null;
  twoFactorRecoveryCodes: string[]; // SHA-256 hashed recovery codes
  phone?: string;
}

export type SafeUser = Omit<User, 'passwordHash' | 'twoFactorSecret' | 'twoFactorRecoveryCodes' | 'failedLoginAttempts' | 'lockedUntil'> & {
  lockedUntil?: string | null;
};

export interface Session {
  id: string; // 256-bit cryptographically random token
  userId: string;
  createdAt: string;
  expiresAt: string;
  lastActiveAt: string;
  userAgent: string;
  ipAddress: string;
}

export type TokenType = 'email_verify' | 'password_reset';

export interface VerificationToken {
  id: string;
  tokenHash: string; // SHA-256 hash of the random single-use token
  userId: string;
  type: TokenType;
  createdAt: string;
  expiresAt: string;
  usedAt: string | null;
}

export type EnquiryStatus = 'new' | 'in_review' | 'approved' | 'in_progress' | 'completed' | 'archived';

export interface Enquiry {
  id: string;
  userId: string | null;
  name: string;
  email: string;
  phone: string;
  serviceRequired: string;
  budget: string;
  timeline: string;
  projectDescription: string;
  status: EnquiryStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  userId: string | null;
  userEmail: string | null;
  eventType: string;
  ipAddress: string;
  userAgent: string;
  details: string;
  createdAt: string;
}

export interface DatabaseSchema {
  users: User[];
  sessions: Session[];
  tokens: VerificationToken[];
  enquiries: Enquiry[];
  auditLogs: AuditLog[];
}
