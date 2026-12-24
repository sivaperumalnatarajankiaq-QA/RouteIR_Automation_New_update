@driver @workbook
Feature: RouteIQ Driver Management - Workbook-driven Add Driver coverage
  Source: RouteIQ_Driver_Management_TestCases(1).xlsx, TC-022 to TC-061.
  The scenario runner uses the test data and expected result stored in test-data/manual-test-cases.json.

  Background:
    Given I am logged in to RouteIQ and have selected the configured hub
    And I am on the Driver Management page

  @positive @TC-022
  Scenario: TC-022 Add a driver with all fields filled correctly [FR-DRV-01]
    When I execute workbook test case "TC-022"
    Then the application result should match the expected result for "TC-022"

  @positive @TC-023
  Scenario: TC-023 Add a driver with only the mandatory fields
    When I execute workbook test case "TC-023"
    Then the application result should match the expected result for "TC-023"

  @negative @TC-024
  Scenario: TC-024 Submit the form with all fields blank
    When I execute workbook test case "TC-024"
    Then the application result should match the expected result for "TC-024"

  @negative @TC-025
  Scenario: TC-025 Leave Full Legal Name blank
    When I execute workbook test case "TC-025"
    Then the application result should match the expected result for "TC-025"

  @negative @TC-026
  Scenario: TC-026 Enter only spaces in Name
    When I execute workbook test case "TC-026"
    Then the application result should match the expected result for "TC-026"

  @negative @TC-027
  Scenario: TC-027 Enter numbers or symbols in Name
    When I execute workbook test case "TC-027"
    Then the application result should match the expected result for "TC-027"

  @negative @TC-028
  Scenario: TC-028 Enter more than one person's name in Name
    When I execute workbook test case "TC-028"
    Then the application result should match the expected result for "TC-028"

  @positive @TC-029
  Scenario: TC-029 Name with initials, dots and spaces
    When I execute workbook test case "TC-029"
    Then the application result should match the expected result for "TC-029"

  @negative @TC-030
  Scenario: TC-030 Enter a very long name
    When I execute workbook test case "TC-030"
    Then the application result should match the expected result for "TC-030"

  @negative @TC-031
  Scenario: TC-031 Leave Contact Mobile Number blank
    When I execute workbook test case "TC-031"
    Then the application result should match the expected result for "TC-031"

  @negative @TC-032
  Scenario: TC-032 Enter mobile number with less than 10 digits
    When I execute workbook test case "TC-032"
    Then the application result should match the expected result for "TC-032"

  @negative @TC-033
  Scenario: TC-033 Enter mobile number with more than 10 digits
    When I execute workbook test case "TC-033"
    Then the application result should match the expected result for "TC-033"

  @negative @TC-034
  Scenario: TC-034 Enter letters or symbols in mobile number
    When I execute workbook test case "TC-034"
    Then the application result should match the expected result for "TC-034"

  @negative @TC-035
  Scenario: TC-035 Enter a wrong Indian mobile number
    When I execute workbook test case "TC-035"
    Then the application result should match the expected result for "TC-035"

  @negative @requires-seed @TC-036
  Scenario: TC-036 Add a driver with an already used mobile number [FR-DRV-01]
    When I execute workbook test case "TC-036"
    Then the application result should match the expected result for "TC-036"

  @negative @requires-seed @TC-037
  Scenario: TC-037 Same mobile number typed with +91 or spaces
    When I execute workbook test case "TC-037"
    Then the application result should match the expected result for "TC-037"

  @positive @requires-seed @TC-038
  Scenario: TC-038 Same mobile number in a different organisation [FR-DRV-01]
    When I execute workbook test case "TC-038"
    Then the application result should match the expected result for "TC-038"

  @negative @TC-039
  Scenario: TC-039 Leave Emergency Contact Number blank
    When I execute workbook test case "TC-039"
    Then the application result should match the expected result for "TC-039"

  @negative @TC-040
  Scenario: TC-040 Enter an invalid Emergency Contact Number
    When I execute workbook test case "TC-040"
    Then the application result should match the expected result for "TC-040"

  @negative @TC-041
  Scenario: TC-041 Use the same number for mobile and emergency contact
    When I execute workbook test case "TC-041"
    Then the application result should match the expected result for "TC-041"

  @positive @TC-042
  Scenario: TC-042 Date of Birth of a driver who is exactly 18
    When I execute workbook test case "TC-042"
    Then the application result should match the expected result for "TC-042"

  @negative @TC-043
  Scenario: TC-043 Date of Birth of a driver below 18
    When I execute workbook test case "TC-043"
    Then the application result should match the expected result for "TC-043"

  @negative @TC-044
  Scenario: TC-044 Future date as Date of Birth
    When I execute workbook test case "TC-044"
    Then the application result should match the expected result for "TC-044"

  @positive @TC-045
  Scenario: TC-045 Enter a correct Aadhaar number
    When I execute workbook test case "TC-045"
    Then the application result should match the expected result for "TC-045"

  @negative @TC-046
  Scenario: TC-046 Enter a wrong Aadhaar number
    When I execute workbook test case "TC-046"
    Then the application result should match the expected result for "TC-046"

  @positive @TC-047
  Scenario: TC-047 Enter a correct driving licence number
    When I execute workbook test case "TC-047"
    Then the application result should match the expected result for "TC-047"

  @negative @TC-048
  Scenario: TC-048 Leave Driving Licence Number blank [FR-DRV-01]
    When I execute workbook test case "TC-048"
    Then the application result should match the expected result for "TC-048"

  @negative @TC-049
  Scenario: TC-049 Enter symbols or a very short licence number
    When I execute workbook test case "TC-049"
    Then the application result should match the expected result for "TC-049"

  @negative @requires-seed @TC-050
  Scenario: TC-050 Use a licence number of another driver
    When I execute workbook test case "TC-050"
    Then the application result should match the expected result for "TC-050"

  @positive @TC-051
  Scenario: TC-051 Licence expiry date in the future
    When I execute workbook test case "TC-051"
    Then the application result should match the expected result for "TC-051"

  @negative @TC-052
  Scenario: TC-052 Leave Licence Expiry Date blank
    When I execute workbook test case "TC-052"
    Then the application result should match the expected result for "TC-052"

  @negative @TC-053
  Scenario: TC-053 Licence expiry date in the past [FR-DRV-01]
    When I execute workbook test case "TC-053"
    Then the application result should match the expected result for "TC-053"

  @positive @TC-054
  Scenario: TC-054 Licence expiring today (boundary)
    When I execute workbook test case "TC-054"
    Then the application result should match the expected result for "TC-054"

  @negative @TC-055
  Scenario: TC-055 Type a wrong year in Licence Expiry Date
    When I execute workbook test case "TC-055"
    Then the application result should match the expected result for "TC-055"

  @positive @TC-056
  Scenario: TC-056 Add a driver with licence class LCV
    When I execute workbook test case "TC-056"
    Then the application result should match the expected result for "TC-056"

  @positive @TC-057
  Scenario: TC-057 Add a driver with licence class HGV
    When I execute workbook test case "TC-057"
    Then the application result should match the expected result for "TC-057"

  @positive @TC-058
  Scenario: TC-058 Add a driver with licence class 3-Wheeler
    When I execute workbook test case "TC-058"
    Then the application result should match the expected result for "TC-058"

  @positive @TC-059
  Scenario: TC-059 Add a driver with licence class Hazmat
    When I execute workbook test case "TC-059"
    Then the application result should match the expected result for "TC-059"

  @positive @TC-060
  Scenario: TC-060 Select more than one licence class and remove one
    When I execute workbook test case "TC-060"
    Then the application result should match the expected result for "TC-060"

  @negative @TC-061
  Scenario: TC-061 Save without selecting any licence class
    When I execute workbook test case "TC-061"
    Then the application result should match the expected result for "TC-061"
