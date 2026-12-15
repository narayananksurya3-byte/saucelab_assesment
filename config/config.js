'use strict';

const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const BROWSERS = ['chromium', 'firefox', 'webkit'];
const LOG_LEVELS = ['error', 'warn', 'info', 'debug'];

const errors = [];

function read(name, fallback) {
  const value = process.env[name];
  return value === undefined || value.trim() === '' ? fallback : value.trim();
}

function readRequired(name) {
  const value = read(name, undefined);
  if (value === undefined) {
    errors.push(`${name} is required but missing (copy config/.env.example to .env)`);
  }
  return value;
}

function readEnum(name, allowed, fallback) {
  const value = read(name, fallback).toLowerCase();
  if (!allowed.includes(value)) {
    errors.push(`${name} must be one of [${allowed.join(', ')}] (got "${value}")`);
    return fallback;
  }
  return value;
}

function readBool(name, fallback) {
  const value = read(name, String(fallback)).toLowerCase();
  if (!['true', 'false'].includes(value)) {
    errors.push(`${name} must be "true" or "false" (got "${value}")`);
    return fallback;
  }
  return value === 'true';
}

function readInt(name, fallback, min = 0) {
  const raw = read(name, String(fallback));
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min) {
    errors.push(`${name} must be an integer >= ${min} (got "${raw}")`);
    return fallback;
  }
  return value;
}

function readUrl(name) {
  const raw = readRequired(name);
  if (raw === undefined) return raw;
  try {
    return new URL(raw).origin;
  } catch (error) {
    errors.push(`${name} must be a valid absolute URL (got "${raw}")`);
    return undefined;
  }
}

const dbEnabled = readBool('DB_ENABLED', false);

const config = {
  baseUrl: readUrl('BASE_URL'),
  browser: readEnum('BROWSER', BROWSERS, 'chromium'),
  headless: readBool('HEADLESS', true),
  slowMo: readInt('SLOW_MO', 0),
  viewport: {
    width: readInt('VIEWPORT_WIDTH', 1280, 320),
    height: readInt('VIEWPORT_HEIGHT', 720, 240),
  },
  defaultTimeout: readInt('DEFAULT_TIMEOUT', 10000, 1000),
  logLevel: readEnum('LOG_LEVEL', LOG_LEVELS, 'info'),
  traceOnFailure: readBool('TRACE_ON_FAILURE', false),
  testRunId: read('TEST_RUN_ID', `run_${Date.now()}`),
  db: {
    enabled: dbEnabled,
    host: dbEnabled ? readRequired('DB_HOST') : read('DB_HOST', ''),
    port: readInt('DB_PORT', 3306, 1),
    user: dbEnabled ? readRequired('DB_USER') : read('DB_USER', ''),
    password: dbEnabled ? readRequired('DB_PASSWORD') : read('DB_PASSWORD', ''),
    database: dbEnabled ? readRequired('DB_NAME') : read('DB_NAME', ''),
  },
};

if (errors.length > 0) {
  throw new Error(`Invalid configuration:\n - ${errors.join('\n - ')}`);
}

module.exports = Object.freeze(config);
