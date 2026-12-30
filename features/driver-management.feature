@driver
Feature: RouteIQ Driver Management

  @TC-022 @positive
  Scenario: Add a driver with all fields filled correctly [FR-DRV-01]
    Given I am logged in to RouteIQ and have selected the configured hub
    And I am on the Driver Management page
    When I execute workbook test case "TC-022"
    Then the application result should match the expected result for "TC-022"
