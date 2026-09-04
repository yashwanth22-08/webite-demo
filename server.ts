import express from 'express';
import path from 'path';
import cookieParser from 'cookie-parser';
import { createServer as createViteServer } from 'vite';
import { apiRouter } from './server/routes';
import { securityHeadersMiddleware } from './server/security';
import { seedInitialAdmin } from './server/seed';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Security Headers (CSP, HSTS, X-Content-Type-Options, etc.)
  app.use(securityHeadersMiddleware);

  // Trust proxy for secure cookies behind reverse proxy
  app.set('trust proxy', 1);

  // Body and cookie parsing
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(cookieParser());

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'WEBCRAFT API',
    });
  });

  // Mount API Router
  app.use('/api', apiRouter);

  // Seed initial administrator account if needed
  try {
    await seedInitialAdmin();
  } catch (seedErr) {
    console.error('Admin seed error:', seedErr);
  }

  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[WEBCRAFT] Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
