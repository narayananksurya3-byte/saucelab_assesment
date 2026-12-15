'use strict';

const BasePage = require('./BasePage');
const ROUTES = require('./routes');
const { waitForUrl } = require('../support/waitUtils');

class CheckoutPage extends BasePage {
  get firstNameInput() { return this.page.getByTestId('firstName'); }
  get lastNameInput() { return this.page.getByTestId('lastName'); }
  get postalCodeInput() { return this.page.getByTestId('postalCode'); }
  get continueButton() { return this.page.getByTestId('continue'); }
  get finishButton() { return this.page.getByTestId('finish'); }

  async fillCustomerInformation({ firstName, lastName, postalCode }) {
    await this.fill(this.firstNameInput, firstName, 'first name');
    await this.fill(this.lastNameInput, lastName, 'last name');
    await this.fill(this.postalCodeInput, postalCode, 'postal code');
  }

  async continueToOverview() {
    await this.click(this.continueButton, 'continue button');
    await waitForUrl(this.page, this.urlFor(ROUTES.CHECKOUT_STEP_TWO));
  }

  async finishOrder() {
    await this.click(this.finishButton, 'finish button');
    await waitForUrl(this.page, this.urlFor(ROUTES.CHECKOUT_COMPLETE));
  }
}

module.exports = CheckoutPage;
