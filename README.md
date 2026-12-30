# RouteIQ Automation Framework

This project uses the **shared-folder Page Object Model layout** requested for RouteIQ. Each module has its own file inside the same `features`, `step-definitions`, and `pages` folders. The project does not use nested `modules/<module>` directories.

## Folder structure

```text
RouteIQ_Automation_Framework/
├── features/
│   ├── login.feature
│   ├── hub-selection.feature
│   └── driver-management.feature
├── pages/
│   ├── LoginPage.js
│   ├── HubSelectionPage.js
│   └── DriverManagementPage.js
├── step-definitions/
│   ├── login.steps.js
│   ├── hub-selection.steps.js
│   └── driver-management.steps.js
├── support/
│   ├── driver.js
│   └── hooks.js
├── test-data/
│   ├── driver-data.js
│   └── manual-test-cases.json
├── reports/
├── screenshots/
├── test-results/
├── .env.example
├── .gitignore
├── cucumber.js
└── package.json
```

## Setup

1. Install Node.js and Google Chrome.
2. Extract this ZIP and open the extracted `RouteIQ_Automation_Framework` folder in VS Code.
3. Open the integrated terminal in the project root.
4. Install dependencies:

   ```powershell
   npm install
   ```

5. Copy `.env.example` to `.env` and enter the authorized test credentials and hub name:

   ```env
   BASE_URL=https://dpi2n8geyjp6x.cloudfront.net/auth/login
   HEADLESS=false
   ORGANIZATION_CODE=your-organization-code
   WORK_EMAIL=your-work-email
   PASSWORD=your-password
   HUB_NAME=Bhiwandi Central Hub
   ```

6. Do not commit `.env` or share it; it contains credentials. `.gitignore` excludes it.

## Run individual modules

Run these commands from the project root. The module scripts use Cucumber tags so they do not repeat feature paths already configured in `cucumber.js`.

```powershell
npm run test:login
npm run test:hub
npm run test:driver
npm run test:tc022
```

Run all discovered features:

```powershell
npm test
```

## Current execution flow

- **Login:** credentials are read from `.env` and entered through `LoginPage.js`.
- **Onboarding:** the user/role onboarding sequence may still need to be completed manually, if the application presents it.
- **Hub selection:** `HubSelectionPage.js` attempts to select the configured `HUB_NAME` and launch the dashboard automatically.
- **Driver Management:** `DriverManagementPage.js` opens the module, opens the Enroll New Driver form, fills the test data, and submits the selected workbook case.

## Important validation notes

- JavaScript syntax should be checked locally with `node --check` before running. Package assembly does not prove that application selectors or API-backed dropdowns work in the live application.
- The Terminal Node dropdown previously showed `Loading hubs...`. The current Driver Management page waits for the option list to populate and prints available options if the configured terminal is missing. If the application continues to return only a loading placeholder, investigate the page's network/data-loading behavior; do not invent a substitute terminal value.
- `test-data/manual-test-cases.json` in this starter package contains only a TC-022 starter record. Replace it with the full JSON export of the approved manual test-case workbook before expecting the other workbook cases to execute.
- The existing mapping in `DriverManagementPage.js` is a starter implementation. Validate each field locator and expected result against the current RouteIQ UI and workbook before using it for release evidence.
- The browser is configured as a shared session for one Cucumber run. Login and hub setup in the Driver Management scenario are executed by that scenario's Given step.

## Eclipse

This is a Node.js/JavaScript project, not a Maven Java project. In Eclipse, use **File → Import → General → Existing Projects into Workspace** if your Eclipse installation supports the project folder, or open the folder through an appropriate JavaScript/Node development plugin. Keep VS Code as the primary terminal/test runner if Eclipse does not provide Node.js tooling.
