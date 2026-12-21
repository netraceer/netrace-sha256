import cors from 'cors';
import express, { type ErrorRequestHandler, type Express } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import helmet from 'helmet';
import { healthRouter } from './routes/health.js';
import { lineagesRouter } from './routes/lineages.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_DIST_DIR = path.resolve(__dirname, '../../frontend/dist');

export function createApp(): Express {
  const app = express();

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          frameSrc: ["'self'", 'https:', 'http://localhost:*', 'http://127.0.0.1:*'],
        },
      },
    }),
  );
  app.use(cors());
  app.use(express.json({ limit: '100kb' }));

  app.use('/api/health', healthRouter);
  app.use('/api', lineagesRouter);

  if (fs.existsSync(FRONTEND_DIST_DIR)) {
    const indexHtmlPath = path.join(FRONTEND_DIST_DIR, 'index.html');
    app.use(
      '/demos',
      helmet.contentSecurityPolicy({
        directives: {
          scriptSrc: ["'self'", "'unsafe-inline'"],
        },
      }),
    );
    app.use(express.static(FRONTEND_DIST_DIR));
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path === '/api' || req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(indexHtmlPath);
    });
  }

  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
    if (res.headersSent) {
      next(err);
      return;
    }

    if (err instanceof SyntaxError && 'status' in err && err.status === 400) {
      res.status(400).json({ error: 'Invalid JSON payload' });
      return;
    }

    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  };

  app.use(errorHandler);

  return app;
}
