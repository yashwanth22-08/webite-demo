import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { DatabaseSchema, User, Session, VerificationToken, Enquiry, AuditLog, SafeUser, EnquiryStatus } from './types';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = process.env.DATABASE_PATH 
  ? path.resolve(process.cwd(), process.env.DATABASE_PATH)
  : path.join(DATA_DIR, 'webcraft.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  } catch (err) {
    console.error('Failed to create data directory:', err);
  }
}

// In-memory representation backed by atomic persistent storage
let db: DatabaseSchema = {
  users: [],
  sessions: [],
  tokens: [],
  enquiries: [],
  auditLogs: [],
};

// Load database from disk on startup
function loadDatabase(): void {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      db = {
        users: Array.isArray(parsed.users) ? parsed.users : [],
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        tokens: Array.isArray(parsed.tokens) ? parsed.tokens : [],
        enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
        auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
      };
    } else {
      saveDatabase();
    }
  } catch (error) {
    console.error('Failed to load database file, initializing clean store:', error);
    saveDatabase();
  }
}

// Atomic persistence to avoid corruption
function saveDatabase(): void {
  try {
    const serialized = JSON.stringify(db, null, 2);
    const tempFile = `${DB_FILE}.${Date.now()}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    fs.writeFileSync(tempFile, serialized, 'utf-8');
    try {
      fs.renameSync(tempFile, DB_FILE);
    } catch {
      fs.copyFileSync(tempFile, DB_FILE);
      try { fs.unlinkSync(tempFile); } catch {}
    }
  } catch (error) {
    console.error('CRITICAL: Failed to persist database state to disk:', error);
  }
}

// Initialize on module load
loadDatabase();

// Clean up expired sessions periodically (every 15 minutes)
setInterval(() => {
  const now = new Date().toISOString();
  const initialCount = db.sessions.length;
  db.sessions = db.sessions.filter(s => s.expiresAt > now);
  if (db.sessions.length !== initialCount) {
    saveDatabase();
  }
}, 15 * 60 * 1000);

export const toSafeUser = (user: User): SafeUser => {
  const { passwordHash, twoFactorSecret, twoFactorRecoveryCodes, failedLoginAttempts, lockedUntil, ...safe } = user;
  return {
    ...safe,
    lockedUntil: lockedUntil && new Date(lockedUntil) > new Date() ? lockedUntil : null,
  };
};

export const database = {
  users: {
    findByEmail(email: string): User | null {
      const normalized = email.trim().toLowerCase();
      return db.users.find(u => u.email.toLowerCase() === normalized) || null;
    },

    findById(id: string): User | null {
      return db.users.find(u => u.id === id) || null;
    },

    create(user: Omit<User, 'id' | 'createdAt' | 'failedLoginAttempts' | 'lockedUntil'>): User {
      const newUser: User = {
        ...user,
        id: crypto.randomUUID(),
        email: user.email.trim().toLowerCase(),
        createdAt: new Date().toISOString(),
        failedLoginAttempts: 0,
        lockedUntil: null,
      };
      db.users.push(newUser);
      saveDatabase();
      return newUser;
    },

    update(id: string, updates: Partial<User>): User | null {
      const idx = db.users.findIndex(u => u.id === id);
      if (idx === -1) return null;
      db.users[idx] = { ...db.users[idx], ...updates };
      saveDatabase();
      return db.users[idx];
    },

    listAll(): SafeUser[] {
      return db.users.map(toSafeUser);
    },

    count(): number {
      return db.users.length;
    }
  },

  sessions: {
    create(sessionData: Omit<Session, 'id' | 'createdAt' | 'lastActiveAt'>): Session {
      const session: Session = {
        ...sessionData,
        id: crypto.randomBytes(32).toString('hex'), // 256-bit cryptographically secure token
        createdAt: new Date().toISOString(),
        lastActiveAt: new Date().toISOString(),
      };
      db.sessions.push(session);
      saveDatabase();
      return session;
    },

    findById(id: string): Session | null {
      const session = db.sessions.find(s => s.id === id);
      if (!session) return null;
      if (new Date(session.expiresAt) < new Date()) {
        this.delete(id);
        return null;
      }
      return session;
    },

    touch(id: string): void {
      const session = db.sessions.find(s => s.id === id);
      if (session) {
        session.lastActiveAt = new Date().toISOString();
        saveDatabase();
      }
    },

    delete(id: string): void {
      db.sessions = db.sessions.filter(s => s.id !== id);
      saveDatabase();
    },

    deleteByUserId(userId: string): void {
      db.sessions = db.sessions.filter(s => s.userId !== userId);
      saveDatabase();
    },

    deleteOtherUserSessions(userId: string, currentSessionId: string): void {
      db.sessions = db.sessions.filter(s => s.userId !== userId || s.id === currentSessionId);
      saveDatabase();
    },

    listByUserId(userId: string): Session[] {
      const now = new Date().toISOString();
      return db.sessions.filter(s => s.userId === userId && s.expiresAt > now);
    }
  },

  tokens: {
    create(userId: string, type: 'email_verify' | 'password_reset', rawToken: string, expiresInMinutes: number): VerificationToken {
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const expiresAt = new Date(Date.now() + expiresInMinutes * 60 * 1000).toISOString();
      
      // Invalidate existing active tokens of the same type for this user
      db.tokens.forEach(t => {
        if (t.userId === userId && t.type === type && !t.usedAt) {
          t.usedAt = new Date().toISOString();
        }
      });

      const tokenRecord: VerificationToken = {
        id: crypto.randomUUID(),
        tokenHash,
        userId,
        type,
        createdAt: new Date().toISOString(),
        expiresAt,
        usedAt: null,
      };

      db.tokens.push(tokenRecord);
      saveDatabase();
      return tokenRecord;
    },

    findValid(rawToken: string, type: 'email_verify' | 'password_reset'): VerificationToken | null {
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const now = new Date().toISOString();
      const token = db.tokens.find(t => t.tokenHash === tokenHash && t.type === type && !t.usedAt && t.expiresAt > now);
      return token || null;
    },

    markUsed(id: string): void {
      const token = db.tokens.find(t => t.id === id);
      if (token) {
        token.usedAt = new Date().toISOString();
        saveDatabase();
      }
    }
  },

  enquiries: {
    create(enquiryData: Omit<Enquiry, 'id' | 'status' | 'adminNotes' | 'createdAt' | 'updatedAt'>): Enquiry {
      const newEnquiry: Enquiry = {
        ...enquiryData,
        id: `ENQ-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
        status: 'new',
        adminNotes: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      db.enquiries.unshift(newEnquiry);
      saveDatabase();
      return newEnquiry;
    },

    listAll(): Enquiry[] {
      return [...db.enquiries];
    },

    listByUserIdOrEmail(userId: string | null, email: string): Enquiry[] {
      const normEmail = email.trim().toLowerCase();
      return db.enquiries.filter(e => 
        (userId && e.userId === userId) || e.email.trim().toLowerCase() === normEmail
      );
    },

    findById(id: string): Enquiry | null {
      return db.enquiries.find(e => e.id === id) || null;
    },

    update(id: string, updates: { status?: EnquiryStatus; adminNotes?: string }): Enquiry | null {
      const idx = db.enquiries.findIndex(e => e.id === id);
      if (idx === -1) return null;
      db.enquiries[idx] = {
        ...db.enquiries[idx],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      saveDatabase();
      return db.enquiries[idx];
    }
  },

  auditLogs: {
    log(event: {
      userId?: string | null;
      userEmail?: string | null;
      eventType: string;
      ipAddress: string;
      userAgent: string;
      details: string;
    }): void {
      const logEntry: AuditLog = {
        id: crypto.randomUUID(),
        userId: event.userId || null,
        userEmail: event.userEmail || null,
        eventType: event.eventType,
        ipAddress: event.ipAddress,
        userAgent: event.userAgent.slice(0, 250),
        details: event.details.slice(0, 500),
        createdAt: new Date().toISOString(),
      };

      db.auditLogs.unshift(logEntry);
      // Keep most recent 1000 logs
      if (db.auditLogs.length > 1000) {
        db.auditLogs = db.auditLogs.slice(0, 1000);
      }
      saveDatabase();
    },

    listRecent(limit: number = 100): AuditLog[] {
      return db.auditLogs.slice(0, limit);
    }
  }
};
