'use strict';

const BasePage = require('./BasePage');
const ROUTES = require('./routes');
const { waitForUrl } = require('../support/waitUtils');

const PRODUCT_CARD = '.inventory_item';

class InventoryPage extends BasePage {
  static get TITLE() { return 'Products'; }

  get url() { return this.urlFor(ROUTES.INVENTORY); }
  get title() { return this.page.getByTestId('title'); }
  get cartBadge() { return this.page.getByTestId('shopping-cart-badge'); }
  get cartLink() { return this.page.getByTestId('shopping-cart-link'); }

  productCard(productName) {
    return this.page
      .locator(PRODUCT_CARD)
      .filter({ has: this.page.getByText(productName, { exact: true }) });
  }

  async addToCart(productName) {
    const addButton = this.productCard(productName).getByRole('button', { name: /add to cart/i });
    await this.click(addButton, `add to cart (card scoped): ${productName}`);
  }

  async addToCartByTestId(productName) {
    const slug = productName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await this.click(this.page.getByTestId(`add-to-cart-${slug}`), `add to cart (data-test): ${productName}`);
  }

  async openCart() {
    await this.click(this.cartLink, 'cart icon');
    await waitForUrl(this.page, this.urlFor(ROUTES.CART));
  }
}

module.exports = InventoryPage;
