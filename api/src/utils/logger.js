'use strict';

/**
 * Minimal structured logger. Keeps output readable in a terminal while still
 * being easy to ship to a collector later (single JSON line shape on demand).
 */
const LEVELS = { error: 0, warn: 1, info: 2, debug: 3 };
const threshold = LEVELS[process.env.LOG_LEVEL] ?? LEVELS.info;

const stamp = () => new Date().toISOString();

const format = (level, message, meta) => {
  const base = `${stamp()} ${level.toUpperCase().padEnd(5)} ${message}`;
  if (meta === undefined || meta === null) return base;
  if (meta instanceof Error) return `${base} | ${meta.message}${meta.stack ? `\n${meta.stack}` : ''}`;
  try {
    return `${base} | ${JSON.stringify(meta)}`;
  } catch {
    return `${base} | [unserializable meta]`;
  }
};

const write = (level, message, meta) => {
  if (LEVELS[level] > threshold) return;
  const line = format(level, message, meta);
  if (level === 'error' || level === 'warn') process.stderr.write(`${line}\n`);
  else process.stdout.write(`${line}\n`);
};

module.exports = {
  error: (message, meta) => write('error', message, meta),
  warn: (message, meta) => write('warn', message, meta),
  info: (message, meta) => write('info', message, meta),
  debug: (message, meta) => write('debug', message, meta),
};
