@hub
Feature: RouteIQ Hub Selection

  Scenario: Select the configured hub and launch the dashboard
    Given I sign in and complete any required onboarding
    When I select the configured hub
    Then the Operations Dashboard should be displayed
