const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('node:assert/strict');
const { LoginPage } = require('../pages/LoginPage');
const { HubSelectionPage } = require('../pages/HubSelectionPage');

Given('I sign in and complete any required onboarding', async function () {
    this.loginPage = new LoginPage(this.driver);
    await this.loginPage.open();
    await this.loginPage.loginFromEnv();
    console.log('If RouteIQ displays user/role onboarding, complete those screens.');
});

When('I select the configured hub', async function () {
    this.hubPage = new HubSelectionPage(this.driver);
    await this.hubPage.selectConfiguredHub();
});

Then('the Operations Dashboard should be displayed', async function () {
    const url = await this.driver.getCurrentUrl();
    assert.ok(url.includes('/app/dashboard'), `Unexpected dashboard URL: ${url}`);
});
