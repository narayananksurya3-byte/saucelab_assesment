'use strict';

const BasePage = require('./BasePage');
const ROUTES = require('./routes');
const { waitForUrl } = require('../support/waitUtils');

class CartPage extends BasePage {
  get checkoutButton() { return this.page.getByTestId('checkout'); }
  get cartItems() { return this.page.locator('.cart_item'); }

  itemByName(productName) {
    return this.page
      .locator('.cart_item')
      .filter({ has: this.page.getByText(productName, { exact: true }) });
  }

  async proceedToCheckout() {
    await this.click(this.checkoutButton, 'checkout button');
    await waitForUrl(this.page, this.urlFor(ROUTES.CHECKOUT_STEP_ONE));
  }
}

module.exports = CartPage;
