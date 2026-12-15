'use strict';

const path = require('path');
const {
  BeforeAll, AfterAll, Before, After, BeforeStep, setDefaultTimeout, Status,
} = require('@cucumber/cucumber');
const config = require('../config/config');
const logger = require('./logger');
const db = require('./dbClient');
const { launchBrowser, createContext, startTracing, stopTracing } = require('./driverFactory');
const { artifactName, captureFailure } = require('./screenshot');

const TRACE_DIR = path.resolve(__dirname, '..', 'reports', 'traces');

setDefaultTimeout(config.defaultTimeout * 3);

let browser;

BeforeAll({ timeout: 60000 }, async function () {
  logger.info(`Run ${config.testRunId} starting`);
  browser = await launchBrowser();
});

AfterAll(async function () {
  try {
    if (browser) await browser.close();
  } finally {
    await db.close();
  }
});

Before(async function ({ pickle }) {
  logger.info(`START: ${pickle.name}`);
  this.context = await createContext(browser);
  await startTracing(this.context);
  this.page = await this.context.newPage();
});

BeforeStep(function ({ pickleStep }) {
  logger.info(`STEP: ${pickleStep.text}`);
});

After(async function ({ pickle, result }) {
  const failed = Boolean(result) && result.status === Status.FAILED;
  const baseName = artifactName(pickle.name);
  try {
    if (failed && this.page) {
      const { buffer, filePath } = await captureFailure(this.page, baseName);
      this.attach(buffer, 'image/png');
      logger.error(`FAILED: ${pickle.name} | screenshot: ${filePath}`);
    }
    if (this.context) {
      await stopTracing(this.context, failed ? path.join(TRACE_DIR, `${baseName}.zip`) : null);
    }
  } catch (error) {
    logger.error(`Artifact capture failed: ${error.message}`);
  } finally {
    if (this.context) await this.context.close();
    logger.info(`END: ${pickle.name} [${result ? result.status : 'UNKNOWN'}]`);
  }
});
