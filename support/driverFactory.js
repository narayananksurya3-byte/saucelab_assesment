'use strict';

const fs = require('fs');
const path = require('path');
const playwright = require('@playwright/test');
const config = require('../config/config');
const logger = require('./logger');

async function launchBrowser() {
  playwright.selectors.setTestIdAttribute('data-test');
  const browser = await playwright[config.browser].launch({
    headless: config.headless,
    slowMo: config.slowMo,
  });
  logger.info(`Browser launched: ${config.browser} (headless=${config.headless}, slowMo=${config.slowMo})`);
  return browser;
}

async function createContext(browser) {
  const context = await browser.newContext({ viewport: config.viewport });
  context.setDefaultTimeout(config.defaultTimeout);
  context.setDefaultNavigationTimeout(config.defaultTimeout);
  return context;
}

async function startTracing(context) {
  if (!config.traceOnFailure) return;
  await context.tracing.start({ screenshots: true, snapshots: true });
}

async function stopTracing(context, filePath) {
  if (!config.traceOnFailure) return;
  if (!filePath) {
    await context.tracing.stop();
    return;
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  await context.tracing.stop({ path: filePath });
}

module.exports = { launchBrowser, createContext, startTracing, stopTracing };
