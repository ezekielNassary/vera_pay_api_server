'use strict';

/**
 * Static server for the built VeraPay site.
 *
 * PM2 runs this on the web port (3101) and nginx proxies verapay.co.tz to it,
 * which keeps deployment identical to the API: same PM2 file, same log setup,
 * same restart policy. nginx could serve dist/ directly instead — this is the
 * option that keeps "pm2 reload" sufficient for both services.
 */

const path = require('path');
const fs = require('fs');
const express = require('express');
const compression = require('compression');

const PORT = Number.parseInt(process.env.PORT || '3101', 10);
const HOST = process.env.HOST || '0.0.0.0';
const DIST = path.join(__dirname, 'dist');
const STARTED_AT = Date.now();

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error(`[verapay-web] dist/index.html not found. Run "npm run build" in web/ first.`);
  process.exit(1);
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(compression());

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'verapay-web',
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

// Single-page site: every unknown path falls back to the app shell.
app.get('*', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(DIST, 'index.html'));
});

app.use((req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Not found' } });
});

const server = app.listen(PORT, HOST, () => {
  console.log(`[verapay-web] serving ${DIST} on http://${HOST}:${PORT}`);
  if (typeof process.send === 'function') process.send('ready');
});

server.keepAliveTimeout = 65000;
server.headersTimeout = 66000;

const shutdown = (signal) => {
  console.log(`[verapay-web] ${signal} received, shutting down`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10000).unref();
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
