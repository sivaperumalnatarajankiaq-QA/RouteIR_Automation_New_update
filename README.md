# RouteIQ Driver Management Automation

## Scope
- Login and Hub Selection are setup helpers.
- `features/driver-management.feature` contains 40 workbook-derived Add Driver scenarios TC-022 to TC-061: 14 positive and 26 negative. Four duplicate-data cases are tagged `@requires-seed` and excluded from default runs until their fixtures are prepared.
- `test-data/manual-test-cases.json` and `test-data/automation-coverage.json` preserve all 142 workbook test cases and their manual classifications/statuses. Cases outside TC-022..TC-061 are currently coverage inventory only, not executable automation.
- Duplicate-data cases TC-036, TC-037, TC-038 and TC-050 require pre-seeded records/organisation fixtures.

## Project structure
- `features/driver-management.feature`: Gherkin scenarios and workbook TC IDs.
- `features/step-definitions/driver-management.steps.js`: Cucumber step bindings.
- `features/support/hooks.js`: browser lifecycle and failure screenshots.
- `pages/LoginPage.js`: login page actions.
- `pages/HubSelectionPage.js`: hub selection actions.
- `pages/DriverManagementPage.js`: Add Driver page actions and workbook test runner.
- `test-data/manual-test-cases.json`: extracted workbook data for all 142 cases.
- `test-data/driver-data.js`: reusable valid/invalid data.

## Setup in VS Code
1. Extract the ZIP.
2. VS Code > File > Open Folder > choose `RouteIQ-Automation-Updated`.
3. Open Terminal > New Terminal.
4. Run `npm install`.
5. Run `npx playwright install chromium`.
6. Copy `.env.example` to `.env`.
7. Fill `.env` with authorised QA credentials and the actual hub name. Do not commit `.env`.

## First-run locator verification
The supplied URL is configured, but the application is client-rendered and its accessible labels/roles have not been verified here. Run:
`npm run codegen`
Use the opened RouteIQ page to inspect the actual controls. Update locator definitions in `pages/LoginPage.js`, `pages/HubSelectionPage.js`, and `pages/DriverManagementPage.js` if the live labels differ.

## Run
- `npm run test:driver`
- `npm run test:positive`
- `npm run test:negative`
- `npm run test:all` (excludes `@requires-seed` cases)
- `npm run test:seeded` (run only after duplicate-driver / second-organisation fixtures are prepared)

HTML report: `reports/cucumber-report.html`

## Important workbook notes
- The workbook's date examples were prepared on 21-Dec-2026. Date boundaries are calculated dynamically where appropriate; review any fixed date input against the actual execution date.
- TC-036/037/038/050 need pre-existing duplicate mobile/licence data or a second organisation. The runner intentionally stops and explains the missing fixture rather than silently producing a misleading pass.
- The application selectors and exact validation text must be confirmed against the QA application before execution. The current locator strategy is a starter implementation, not a claim of successful live execution. Login and Hub Selection are setup helpers; the uploaded workbook does not contain Login or Hub Selection test cases.
- Several workbook cases outside TC-022..TC-061 cover list, search, filters, pagination, export/import, edit/deactivate, licence validity and access/security. They are preserved in the coverage inventory but require their own page methods and feature scenarios in subsequent implementation.
