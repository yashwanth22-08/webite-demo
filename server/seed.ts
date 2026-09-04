import bcrypt from 'bcryptjs';
import { database } from './db';

export async function seedInitialAdmin(): Promise<void> {
  const users = database.users.listAll();
  const adminEmail = process.env.ADMIN_INITIAL_EMAIL || 'admin@webcraft.studio';
  const adminPassword = process.env.ADMIN_INITIAL_PASSWORD || 'Admin@Webcraft2026!';

  const existingAdmin = users.find(u => u.email.toLowerCase() === adminEmail.toLowerCase() || u.role === 'admin');

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);

    const admin = database.users.create({
      name: 'WEBCRAFT Admin',
      email: adminEmail,
      passwordHash,
      emailVerified: true,
      role: 'admin',
      lastLoginAt: null,
      twoFactorEnabled: false,
      twoFactorSecret: null,
      twoFactorRecoveryCodes: [],
    });

    database.auditLogs.log({
      userId: admin.id,
      userEmail: admin.email,
      eventType: 'SYSTEM_INITIAL_ADMIN_PROVISIONED',
      ipAddress: '127.0.0.1',
      userAgent: 'System Seed Initializer',
      details: `Provisioned initial administrator account with email: ${adminEmail}`,
    });

    console.log('=====================================================');
    console.log('[WEBCRAFT AUTH] Initial Administrator Account Created:');
    console.log(`Email:    ${adminEmail}`);
    console.log(`Password: ${adminPassword}`);
    console.log('=====================================================');
  } else {
    // Ensure admin is not locked from previous failed attempts
    database.users.update(existingAdmin.id, {
      lockedUntil: null,
      failedLoginAttempts: 0,
    });
  }

  // Also seed a demo Client account for immediate testing of Client Portal
  const clientEmail = 'client@webcraft.studio';
  const clientPassword = 'Client@Webcraft2026!';
  const existingClient = users.find(u => u.email.toLowerCase() === clientEmail.toLowerCase());

  if (!existingClient) {
    const passwordHash = await bcrypt.hash(clientPassword, 12);

    const client = database.users.create({
      name: 'Alex Vance (Client Demo)',
      email: clientEmail,
      passwordHash,
      emailVerified: true,
      role: 'user',
      lastLoginAt: null,
      twoFactorEnabled: false,
      twoFactorSecret: null,
      twoFactorRecoveryCodes: [],
    });

    database.auditLogs.log({
      userId: client.id,
      userEmail: client.email,
      eventType: 'SYSTEM_DEMO_CLIENT_PROVISIONED',
      ipAddress: '127.0.0.1',
      userAgent: 'System Seed Initializer',
      details: `Provisioned demo client account: ${clientEmail}`,
    });
  } else {
    database.users.update(existingClient.id, {
      lockedUntil: null,
      failedLoginAttempts: 0,
    });
  }
}
