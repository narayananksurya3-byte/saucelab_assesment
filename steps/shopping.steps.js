'use strict';

const { When, Then } = require('@cucumber/cucumber');
const { expectVisible, expectText } = require('../support/waitUtils');
const { expect } = require('@playwright/test');

When('I add {string} to the cart', async function (productName) {
  await this.inventoryPage.addToCart(productName);
});

Then('the cart badge should show {string}', async function (count) {
  await expectText(this.inventoryPage.cartBadge, count, 'cart badge');
});

When('I open the cart', async function () {
  await this.inventoryPage.openCart();
});

Then('{string} should be listed in the cart', async function (productName) {
  await expectVisible(this.cartPage.itemByName(productName), `cart item ${productName}`);
});

Then('the cart should contain {int} item', async function (count) {
  await expect(this.cartPage.cartItems).toHaveCount(count);
});

Then('the quantity for {string} should be {string}', async function (productName, quantity) {
  const item = this.cartPage.itemByName(productName);
  await expect(item.locator('.cart_quantity')).toHaveText(quantity);
});
