Feature: Login

  @smoke @negative
  Scenario Outline: Login is rejected for invalid credentials
    Given I am on the login page
    When I log in as the "<user>" user
    Then I should be shown the expected login error
    And I should remain on the login page
    And the login button should still be visible
    And I should not see the inventory page

    Examples:
      | user    |
      | invalid |
      | locked  |
