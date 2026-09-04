export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  role: UserRole;
  createdAt: string;
  lastLoginAt: string | null;
  twoFactorEnabled: boolean;
  phone?: string;
  lockedUntil?: string | null;
}

export interface ActiveSession {
  id: string;
  createdAt: string;
  lastActiveAt: string;
  expiresAt: string;
  userAgent: string;
  ipAddress: string;
  isCurrent: boolean;
}

export type EnquiryStatus = 'new' | 'in_review' | 'approved' | 'in_progress' | 'completed' | 'archived';

export interface ProjectEnquiry {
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

export interface AuditLogEntry {
  id: string;
  userId: string | null;
  userEmail: string | null;
  eventType: string;
  ipAddress: string;
  userAgent: string;
  details: string;
  createdAt: string;
}
