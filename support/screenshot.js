'use strict';

const fs = require('fs');
const path = require('path');

const SCREENSHOT_DIR = path.resolve(__dirname, '..', 'reports', 'screenshots');

function artifactName(scenarioName) {
  const safe = scenarioName.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '').slice(0, 80);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  return `${safe}_${stamp}`;
}

async function captureFailure(page, baseName) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const filePath = path.join(SCREENSHOT_DIR, `${baseName}.png`);
  const buffer = await page.screenshot({ path: filePath, fullPage: true });
  return { buffer, filePath };
}

module.exports = { artifactName, captureFailure };
