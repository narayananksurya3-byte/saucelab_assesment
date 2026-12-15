'use strict';

const db = require('../support/dbClient');

async function main() {
  if (!db.isEnabled) {
    console.log('DB integration is disabled (DB_ENABLED=false); no connection attempted.');
    return;
  }

  try {
    const rows = await db.query('SELECT 1 AS ok');
    if (!rows.length || rows[0].ok !== 1) {
      throw new Error('MySQL returned an unexpected health-check result');
    }
    console.log('DB integration is connected and healthy.');
  } finally {
    await db.close();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
