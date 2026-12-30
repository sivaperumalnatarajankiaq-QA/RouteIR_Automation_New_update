const { By, until } = require('selenium-webdriver');

class LoginPage {
    constructor(driver) {
        this.driver = driver;
        this.organizationCode = By.xpath(
            "//label[contains(translate(normalize-space(.)," +
            "'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz')," +
            "'organization code') or contains(translate(normalize-space(.)," +
            "'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz'),'organisation code')]/following::input[1]"
        );
        this.email = By.xpath(
            "//label[contains(translate(normalize-space(.)," +
            "'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz'),'email')]/following::input[1]"
        );
        this.password = By.xpath(
            "//label[contains(translate(normalize-space(.)," +
            "'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz'),'password')]/following::input[1]"
        );
        this.signInButton = By.xpath(
            "//button[@type='submit' and normalize-space()='Sign in']"
        );
    }

    async open() {
        const url = process.env.BASE_URL ||
            'https://dpi2n8geyjp6x.cloudfront.net/auth/login';
        await this.driver.get(url);
        await this.driver.wait(
            until.elementLocated(this.signInButton),
            20000,
            'RouteIQ Sign in button was not found.'
        );
    }

    async loginFromEnv() {
        const required = [
            'ORGANIZATION_CODE',
            'WORK_EMAIL',
            'PASSWORD'
        ];
        const missing = required.filter(key => !process.env[key]);
        if (missing.length) {
            throw new Error(
                `Missing .env values: ${missing.join(', ')}. Copy .env.example to .env and complete it.`
            );
        }

        const fields = [
            [this.organizationCode, process.env.ORGANIZATION_CODE],
            [this.email, process.env.WORK_EMAIL],
            [this.password, process.env.PASSWORD]
        ];

        for (const [locator, value] of fields) {
            await this.driver.wait(
                until.elementLocated(locator),
                15000,
                `Login field was not found: ${locator.value}`
            );
            const field = await this.driver.findElement(locator);
            await field.clear();
            await field.sendKeys(value);
        }

        await this.driver.findElement(this.signInButton).click();
        console.log('Sign in button clicked successfully.');
    }
}

module.exports = { LoginPage };
