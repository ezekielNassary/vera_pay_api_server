'use strict';

const express = require('express');
const config = require('../config');
const db = require('../db/pool');
const logger = require('../utils/logger');

const router = express.Router();

const startedAt = Date.now();

const basePayload = () => ({
  service: config.appName,
  version: config.version,
  environment: config.env,
  uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
  timestamp: new Date().toISOString(),
});

const checkDatabase = async () => {
  try {
    const result = await db.ping();
    return { status: 'up', latencyMs: result.latencyMs };
  } catch (error) {
    logger.warn('Health check: database unreachable', error.message);
    return { status: 'down', error: error.code || 'DB_UNAVAILABLE' };
  }
};

/**
 * Liveness: is the process alive and serving HTTP?
 * Never touches the database, so a DB outage cannot trigger a restart loop.
 */
router.get(['/health', '/health/live'], (req, res) => {
  res.status(200).json({ status: 'ok', ...basePayload() });
});

/**
 * Readiness: can this instance actually serve traffic (DB reachable)?
 */
router.get('/health/ready', async (req, res) => {
  const database = await checkDatabase();
  const healthy = database.status === 'up';

  res.status(healthy ? 200 : 503).json({
    status: healthy ? 'ok' : 'degraded',
    ...basePayload(),
    checks: { database },
  });
});

/**
 * Detailed diagnostics for admins and monitoring dashboards.
 */
router.get('/health/detailed', async (req, res) => {
  const database = await checkDatabase();
  const healthy = database.status === 'up';
  const memory = process.memoryUsage();

  res.status(healthy ? 200 : 503).json({
    status: healthy ? 'ok' : 'degraded',
    ...basePayload(),
    checks: { database },
    process: {
      pid: process.pid,
      nodeVersion: process.version,
      platform: process.platform,
      memoryMb: {
        rss: Math.round(memory.rss / 1024 / 1024),
        heapUsed: Math.round(memory.heapUsed / 1024 / 1024),
        heapTotal: Math.round(memory.heapTotal / 1024 / 1024),
      },
    },
  });
});

module.exports = router;
