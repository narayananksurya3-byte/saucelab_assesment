'use strict';

const fs = require('fs');
const path = require('path');
const winston = require('winston');
const config = require('../config/config');

const LOG_DIR = path.resolve(__dirname, '..', 'reports', 'logs');
fs.mkdirSync(LOG_DIR, { recursive: true });

const line = winston.format.printf(
  ({ timestamp, level, message }) => `${timestamp} [${level}] ${message}`
);

/** Shared logger. Level comes from LOG_LEVEL; writes to console and reports/logs/test-run.log. */
const logger = winston.createLogger({
  level: config.logLevel,
  format: winston.format.combine(winston.format.timestamp(), line),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(winston.format.colorize(), winston.format.timestamp(), line),
    }),
    new winston.transports.File({ filename: path.join(LOG_DIR, 'test-run.log') }),
  ],
});

module.exports = logger;
