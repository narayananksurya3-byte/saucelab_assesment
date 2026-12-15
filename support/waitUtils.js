'use strict';

const { expect } = require('@playwright/test');
const { setTimeout: delay } = require('timers/promises');
const config = require('../config/config');
const logger = require('./logger');

const webExpect = expect.configure({ timeout: config.defaultTimeout });

async function expectVisible(locator, description) {
  logger.debug(`Expect visible: ${description}`);
  await webExpect(locator).toBeVisible();
}

async function expectText(locator, text, description) {
  logger.debug(`Expect text "${text}": ${description}`);
  await webExpect(locator).toHaveText(text);
}

async function expectContainsText(locator, text, description) {
  logger.debug(`Expect text containing "${text}": ${description}`);
  await webExpect(locator).toContainText(text);
}

async function expectUrl(page, url) {
  logger.debug(`Expect URL: ${url}`);
  await webExpect(page).toHaveURL(url);
}

async function waitForUrl(page, url) {
  logger.debug(`Waiting for URL: ${url}`);
  await page.waitForURL(url, { timeout: config.defaultTimeout });
}

async function retry(fn, options = {}) {
  const { timeout = config.defaultTimeout, interval = 500, description = 'condition' } = options;
  const deadline = Date.now() + timeout;
  let attempts = 0;
  let lastError = null;

  do {
    attempts += 1;
    try {
      const result = await fn();
      if (result) return result;
      lastError = null;
    } catch (error) {
      lastError = error;
    }
    await delay(interval);
  } while (Date.now() < deadline);

  const reason = lastError ? ` Last error: ${lastError.message}` : '';
  throw new Error(`Timed out after ${timeout}ms (${attempts} attempts) waiting for ${description}.${reason}`);
}

module.exports = { expectVisible, expectText, expectContainsText, expectUrl, waitForUrl, retry };
