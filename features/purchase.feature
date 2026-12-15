Feature: Purchase

  @smoke @e2e
  Scenario: Successful purchase of a single product
    Given I am on the login page
    When I log in as the "standard" user
    Then I should see the products page
    When I add "Sauce Labs Backpack" to the cart
    Then the cart badge should show "1"
    When I open the cart
    Then "Sauce Labs Backpack" should be listed in the cart
    And the cart should contain 1 item
    And the quantity for "Sauce Labs Backpack" should be "1"
    When I proceed to checkout
    And I place the order with the default customer details
    Then I should see the order confirmation

  # Example only: needs DB_ENABLED=true and step definitions that use support/dbClient.js.
  # @db
  # Scenario: Completed order is persisted
  #   Given I have completed a purchase of "Sauce Labs Backpack"
  #   Then the order should be stored in the database for this test run
