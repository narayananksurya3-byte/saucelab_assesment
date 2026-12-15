'use strict';

const { When, Then } = require('@cucumber/cucumber');
const { expectVisible, expectText, expectUrl } = require('../support/waitUtils');
const checkoutData = require('../testdata/checkout.json');
const { buildCheckoutCustomer } = require('../testdata/builders');

When('I proceed to checkout', async function () {
  await this.cartPage.proceedToCheckout();
});

When('I place the order with the default customer details', async function () {
  await this.checkoutPage.fillCustomerInformation(buildCheckoutCustomer(checkoutData.customer));
  await this.checkoutPage.continueToOverview();
  await this.checkoutPage.finishOrder();
});

Then('I should see the order confirmation', async function () {
  await expectUrl(this.page, this.checkoutCompletePage.url);
  await expectVisible(this.checkoutCompletePage.header, 'order confirmation header');
  await expectText(this.checkoutCompletePage.header, checkoutData.confirmationMessage, 'order confirmation header');
});
