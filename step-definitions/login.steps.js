const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('node:assert/strict');
const { LoginPage } = require('../pages/LoginPage');

Given('I open the RouteIQ login page', async function () {
    this.loginPage = new LoginPage(this.driver);
    await this.loginPage.open();
});

When('I sign in with the configured credentials', async function () {
    await this.loginPage.loginFromEnv();
});

Then('the sign-in request should leave the login page', async function () {
    await this.driver.wait(async () => {
        const url = await this.driver.getCurrentUrl();
        return !url.includes('/auth/login');
    }, 30000, 'The application remained on the login page.');
    const url = await this.driver.getCurrentUrl();
    assert.ok(!url.includes('/auth/login'), 'Login page is still displayed.');
});
