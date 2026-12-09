'use strict';

const buildApp = require('./app');
const config = require('./config');
const db = require('./db/pool');
const logger = require('./utils/logger');

const app = buildApp();

const server = app.listen(config.port, () => {
  logger.info(`${config.appName} API listening on http://127.0.0.1:${config.port} (${config.env})`);
  logger.info(`Health check: http://127.0.0.1:${config.port}/health`);

  // Tells PM2 (wait_ready: true) that this process can take traffic. Without it
  // a reload would route requests to a process that is still binding the port.
  if (typeof process.send === 'function') process.send('ready');
});

server.keepAliveTimeout = 65000;
server.headersTimeout = 66000;

const shutdown = (signal) => {
  logger.info(`${signal} received, shutting down gracefully`);
  const forceExit = setTimeout(() => {
    logger.error('Shutdown timed out, forcing exit');
    process.exit(1);
  }, 10000);
  forceExit.unref();

  server.close(async () => {
    try {
      await db.close();
    } catch (error) {
      logger.error('Failed closing database pool', error);
    }
    logger.info('Shutdown complete');
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection', reason instanceof Error ? reason : new Error(String(reason)));
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception, exiting', error);
  shutdown('uncaughtException');
});

module.exports = server;
