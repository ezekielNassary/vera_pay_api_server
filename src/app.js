'use strict';

const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const config = require('./config');
const logger = require('./utils/logger');
const healthRoutes = require('./routes/health');
const { notFoundHandler, errorHandler } = require('./middleware/error');

const buildApp = () => {
  const app = express();

  // Needed so rate limiting / logs see the real client address behind nginx.
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(helmet());
  app.use(cors({ origin: config.cors.origin, credentials: true }));

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  // Correlation id: echoed back so clients and logs can be joined.
  app.use((req, res, next) => {
    req.id = req.get('x-request-id') || crypto.randomUUID();
    res.setHeader('x-request-id', req.id);
    next();
  });

  app.use(morgan(config.isProduction ? 'combined' : 'dev', {
    skip: (req) => req.path === '/health' || req.path === '/health/live',
    stream: { write: (line) => logger.info(line.trim()) },
  }));

  app.get('/', (req, res) => {
    res.json({
      service: config.appName,
      version: config.version,
      message: 'VeraPay API is running',
      docs: '/api/v1',
      health: '/health',
    });
  });

  app.use(healthRoutes);

  // Feature routers land here as the platform grows.
  const api = express.Router();
  api.get('/', (req, res) => {
    res.json({ service: config.appName, version: config.version, status: 'ok' });
  });
  app.use('/api/v1', api);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

module.exports = buildApp;
