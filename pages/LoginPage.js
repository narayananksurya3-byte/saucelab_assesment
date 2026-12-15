'use strict';

const BasePage = require('./BasePage');
const ROUTES = require('./routes');

class LoginPage extends BasePage {
  get url() { return this.urlFor(ROUTES.LOGIN); }
  get usernameInput() { return this.page.getByTestId('username'); }
  get passwordInput() { return this.page.getByTestId('password'); }
  get loginButton() { return this.page.getByTestId('login-button'); }
  get errorMessage() { return this.page.getByTestId('error'); }

  async open() {
    await super.open(ROUTES.LOGIN);
  }

  async login(username, password) {
    await this.fill(this.usernameInput, username, 'username');
    await this.fill(this.passwordInput, password, 'password');
    await this.click(this.loginButton, 'login button');
  }
}

module.exports = LoginPage;
