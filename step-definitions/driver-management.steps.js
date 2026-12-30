const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('node:assert/strict');
const { LoginPage } = require('../pages/LoginPage');
const { HubSelectionPage } = require('../pages/HubSelectionPage');
const { DriverManagementPage } = require('../pages/DriverManagementPage');

Given('I am logged in to RouteIQ and have selected the configured hub', async function () {
    this.loginPage = new LoginPage(this.driver);
    await this.loginPage.open();
    await this.loginPage.loginFromEnv();

    this.hubPage = new HubSelectionPage(this.driver);
    await this.hubPage.selectConfiguredHub();
});

Given('I am on the Driver Management page', async function () {
    this.driverPage = new DriverManagementPage(this.driver);
    await this.driverPage.openDriverManagement();
});

When('I execute workbook test case {string}', async function (tcId) {
    this.caseResult = await this.driverPage.executeWorkbookCase(tcId);
});

Then('the application result should match the expected result for {string}', async function (tcId) {
    assert.equal(this.caseResult.tcId, tcId, 'Executed test case ID does not match.');
    assert.equal(
        this.caseResult.passed,
        true,
        `${tcId} failed: ${this.caseResult.details || 'No additional details.'}`
    );
});
