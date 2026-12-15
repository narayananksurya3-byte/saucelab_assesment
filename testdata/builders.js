'use strict';

function buildUser(overrides = {}) {
  return {
    username: 'standard_user',
    password: 'secret_sauce',
    ...overrides,
  };
}

function buildCheckoutCustomer(overrides = {}) {
  return {
    firstName: 'Ada',
    lastName: 'Lovelace',
    postalCode: '600001',
    ...overrides,
  };
}

module.exports = { buildUser, buildCheckoutCustomer };
