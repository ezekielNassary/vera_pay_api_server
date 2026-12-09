'use strict';

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const toInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const env = process.env.NODE_ENV || 'development';

const config = {
  env,
  isProduction: env === 'production',
  appName: process.env.APP_NAME || 'VeraPay',
  version: process.env.APP_VERSION || '0.1.0',
  port: toInt(process.env.PORT, 3100),

  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: toInt(process.env.DB_PORT, 3306),
    user: process.env.DB_USER || 'verapay',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'verapay_db',
    connectionLimit: toInt(process.env.DB_POOL_SIZE, 10),
    // MySQL 8.4 defaults to caching_sha2_password, which cannot send a cleartext
    // password over an unencrypted TCP socket without the server's RSA key.
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  },

  cors: {
    origin: process.env.CORS_ORIGIN === '*' || !process.env.CORS_ORIGIN
      ? '*'
      : process.env.CORS_ORIGIN.split(',').map((value) => value.trim()),
  },
};

const requiredDbKeys = ['DB_HOST', 'DB_USER', 'DB_NAME'];
const missing = requiredDbKeys.filter((key) => !process.env[key]);
if (missing.length > 0) {
  throw new Error(`Missing required environment variables: ${missing.join(', ')}. Copy .env.example to .env.`);
}

module.exports = config;
