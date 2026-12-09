'use strict';

/**
 * Generic static server for the VeraPay front-ends.
 *
 * Every Vite app in this repo (web, merchant, admin) is served by this one file,
 * so cache headers, SPA fallback and the PM2 ready signal cannot drift apart.
 *
 *   PORT          required - port to bind
 *   APP_NAME      optional - name used in /health and logs
 *   DIST_DIR      optional - build output directory, default "dist" (relative to cwd)
 *   HOST          optional - bind address, default 0.0.0.0
 *
 * PM2 sets cwd per app, so `dist` resolves inside web/, merchant/ or admin/.
 */

const path = require('path');
const fs = require('fs');
const express = require('express');
const compression = require('compression');

const PORT = Number.parseInt(process.env.PORT || '', 10);
const HOST = process.env.HOST || '0.0.0.0';
const APP_NAME = process.env.APP_NAME || path.basename(process.cwd());
const DIST = path.resolve(process.cwd(), process.env.DIST_DIR || 'dist');
const STARTED_AT = Date.now();

if (!Number.isInteger(PORT) || PORT <= 0) {
  console.error(`[${APP_NAME}] PORT is not set or invalid.`);
  process.exit(1);
}

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error(`[${APP_NAME}] ${path.join(DIST, 'index.html')} not found. Build the app first.`);
  process.exit(1);
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(compression());

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: APP_NAME,
    uptimeSeconds: Math.floor((Date.now() - STARTED_AT) / 1000),
    timestamp: new Date().toISOString(),
  });
});

// Hashed build assets are immutable; index.html must never be cached.
app.use(
  express.static(DIST, {
    index: false,
    etag: true,
    maxAge: '1h',
    setHeaders(res, filePath) {
      if (filePath.endsWith('index.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
    },
  }),
);

// SPA: unknown paths render the app shell so client routing works on refresh.
app.get('*', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(DIST, 'index.html'));
});

app.use((req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Not found' } });
});

const server = app.listen(PORT, HOST, () => {
  console.log(`[${APP_NAME}] serving ${DIST} on http://${HOST}:${PORT}`);
  if (typeof process.send === 'function') process.send('ready');
});

server.keepAliveTimeout = 65000;
server.headersTimeout = 66000;

const shutdown = (signal) => {
  console.log(`[${APP_NAME}] ${signal} received, shutting down`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10000).unref();
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
