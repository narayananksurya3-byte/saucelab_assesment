'use strict';

const { Given, When, Then } = require('@cucumber/cucumber');
const { expectVisible, expectText, expectUrl } = require('../support/waitUtils');
const InventoryPage = require('../pages/InventoryPage');

Given('I am on the login page', async function () {
  await this.loginPage.open();
  await expectVisible(this.loginPage.loginButton, 'login button');
});

When('I log in as the {string} user', async function (userKey) {
  this.state.user = this.getUser(userKey);
  await this.loginPage.login(this.state.user.username, this.state.user.password);
});

Then('I should see the products page', async function () {
  await expectUrl(this.page, this.inventoryPage.url);
  await expectVisible(this.inventoryPage.title, 'products title');
  await expectText(this.inventoryPage.title, InventoryPage.TITLE, 'products title');
});

Then('I should be shown the expected login error', async function () {
  const { expectedError } = this.state.user;
  await expectVisible(this.loginPage.errorMessage, 'login error message');
  await expectText(this.loginPage.errorMessage, expectedError, 'login error message');
});

Then('I should remain on the login page', async function () {
  await expectUrl(this.page, this.loginPage.url);
});

Then('I should not see the inventory page', async function () {
  await expectUrl(this.page, /^https:\/\/www\.saucedemo\.com\/$/);
});

Then('the login button should still be visible', async function () {
  await expectVisible(this.loginPage.loginButton, 'login button');
});
