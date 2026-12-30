@login
Feature: RouteIQ Login

  Scenario: Sign in using configured credentials
    Given I open the RouteIQ login page
    When I sign in with the configured credentials
    Then the sign-in request should leave the login page
