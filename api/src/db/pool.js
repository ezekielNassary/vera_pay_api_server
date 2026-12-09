'use strict';

const mysql = require('mysql2/promise');
const config = require('../config');
const logger = require('../utils/logger');

let pool;

/**
 * Lazily created connection pool. Creating it at import time would make the
 * process unable to boot when MySQL is down; a health endpoint should be able
 * to report that instead of crashing.
 */
const getPool = () => {
  if (!pool) {
    pool = mysql.createPool({
      host: config.db.host,
      port: config.db.port,
      user: config.db.user,
      password: config.db.password,
      database: config.db.database,
      ...(config.db.ssl ? { ssl: config.db.ssl } : { allowPublicKeyRetrieval: true }),
      waitForConnections: true,
      connectionLimit: config.db.connectionLimit,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 10000,
      timezone: 'Z',
      decimalNumbers: true,
    });

    pool.on('connection', () => logger.debug('MySQL connection established'));
  }
  return pool;
};

/** Round-trip check used by the readiness probe. */
const ping = async () => {
  const startedAt = process.hrtime.bigint();
  const connection = await getPool().getConnection();
  try {
    const [rows] = await connection.query('SELECT 1 AS ok');
    const latencyMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    return {
      ok: rows?.[0]?.ok === 1,
      latencyMs: Math.round(latencyMs * 100) / 100,
    };
  } finally {
    connection.release();
  }
};

const query = async (sql, params) => {
  const [rows] = await getPool().execute(sql, params);
  return rows;
};

const close = async () => {
  if (!pool) return;
  await pool.end();
  pool = null;
  logger.info('MySQL pool closed');
};

module.exports = { getPool, ping, query, close };
