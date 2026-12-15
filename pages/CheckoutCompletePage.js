'use strict';

const BasePage = require('./BasePage');
const ROUTES = require('./routes');

class CheckoutCompletePage extends BasePage {
  get url() { return this.urlFor(ROUTES.CHECKOUT_COMPLETE); }
  get header() { return this.page.getByTestId('complete-header'); }
  get backHomeButton() { return this.page.getByTestId('back-to-products'); }
}

module.exports = CheckoutCompletePage;
