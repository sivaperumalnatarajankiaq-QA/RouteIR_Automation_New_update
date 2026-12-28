
const { By, until } = require('selenium-webdriver');

class LoginPage {
    constructor(driver) {
        this.driver = driver;
        this.loginButton = By.xpath(
    "//button[@type='submit' and normalize-space()='Sign in']"
);

        this.orgCode = By.xpath(
            "//label[contains(translate(., 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), 'organization code') or contains(translate(., 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), 'organisation code')]/following::input[1]"
        );

        this.email = By.xpath(
            "//label[contains(translate(., 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), 'email')]/following::input[1]"
        );

        this.password = By.xpath(
            "//label[contains(translate(., 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), 'password')]/following::input[1]"
        );
    }

    async open() {
        const baseUrl = process.env.BASE_URL ||
            'https://dpi2n8geyjp6x.cloudfront.net/auth/login';

        await this.driver.get(baseUrl);
    }

    
async loginFromEnv() {
    const driver = this.driver;

    // Wait for the organization code field
    await driver.wait(
        until.elementLocated(this.orgCode),
        15000
    );

    // Enter login details
    await driver.findElement(this.orgCode)
        .sendKeys(process.env.ORGANIZATION_CODE || '');

    await driver.findElement(this.email)
        .sendKeys(process.env.WORK_EMAIL || '');

    await driver.findElement(this.password)
        .sendKeys(process.env.PASSWORD || '');

    // Click Sign in button
    await driver.findElement(this.loginButton).click();

    console.log('Sign in button clicked successfully');
}

    }

module.exports = { LoginPage };
