'use strict';

const mysql = require('mysql2/promise');
const config = require('../config/config');
const logger = require('./logger');

class DbClient {
  constructor(dbConfig) {
    this.dbConfig = dbConfig;
    this.pool = null;
  }

  get isEnabled() {
    return this.dbConfig.enabled;
  }

  getPool() {
    if (!this.isEnabled) {
      throw new Error('DB access requested but DB_ENABLED=false');
    }
    if (!this.pool) {
      const { host, port, user, password, database } = this.dbConfig;
      this.pool = mysql.createPool({
        host, port, user, password, database,
        waitForConnections: true,
        connectionLimit: 5,
      });
      logger.info(`DB pool created for ${host}:${port}/${database}`);
    }
    return this.pool;
  }

  async query(sql, params = []) {
    const pool = this.getPool();
    try {
      logger.debug(`DB query: ${sql}`);
      const [rows] = await pool.execute(sql, params);
      return rows;
    } catch (error) {
      throw new Error(`DB query failed (${error.code || 'UNKNOWN'}): ${error.message} | SQL: ${sql}`);
    }
  }

  async close() {
    if (!this.pool) return;
    try {
      await this.pool.end();
      logger.info('DB pool closed');
    } catch (error) {
      logger.warn(`DB pool close failed: ${error.message}`);
    } finally {
      this.pool = null;
    }
  }
}

module.exports = new DbClient(config.db);
