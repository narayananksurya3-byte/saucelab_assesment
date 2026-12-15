'use strict';

const { World, setWorldConstructor } = require('@cucumber/cucumber');
const config = require('../config/config');
const logger = require('./logger');
const users = require('../testdata/users.json');
const LoginPage = require('../pages/LoginPage');
const InventoryPage = require('../pages/InventoryPage');
const CartPage = require('../pages/CartPage');
const CheckoutPage = require('../pages/CheckoutPage');
const CheckoutCompletePage = require('../pages/CheckoutCompletePage');
const { buildUser, buildCheckoutCustomer } = require('../testdata/builders');

class CustomWorld extends World {
  constructor(options) {
    super(options);
    this.config = config;
    this.logger = logger;
    this.runId = config.testRunId;
    this.state = {};
    this.pageObjects = new Map();
  }

  getUser(key) {
    const template = users[key];
    if (!template) {
      throw new Error(`Unknown user "${key}". Available: ${Object.keys(users).join(', ')}`);
    }
    return buildUser(template);
  }

  pageObject(PageClass) {
    if (!this.pageObjects.has(PageClass)) {
      this.pageObjects.set(PageClass, new PageClass(this.page));
    }
    return this.pageObjects.get(PageClass);
  }

  get loginPage() { return this.pageObject(LoginPage); }
  get inventoryPage() { return this.pageObject(InventoryPage); }
  get cartPage() { return this.pageObject(CartPage); }
  get checkoutPage() { return this.pageObject(CheckoutPage); }
  get checkoutCompletePage() { return this.pageObject(CheckoutCompletePage); }
}

setWorldConstructor(CustomWorld);
