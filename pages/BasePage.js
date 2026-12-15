'use strict';

const config = require('../config/config');
const logger = require('../support/logger');

class BasePage {
  constructor(page) {
    this.page = page;
    this.log = logger;
  }

  urlFor(route) {
    return new URL(route, config.baseUrl).href;
  }

  async open(route) {
    this.log.info(`Navigate to ${route}`);
    await this.page.goto(this.urlFor(route));
  }

  async click(locator, description) {
    this.log.info(`Click: ${description}`);
    await locator.click();
  }

  async fill(locator, value, description) {
    this.log.info(`Fill: ${description}`);
    await locator.fill(value);
  }
}

module.exports = BasePage;
