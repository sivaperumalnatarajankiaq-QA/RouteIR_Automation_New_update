const { By, until } = require('selenium-webdriver');

class HubSelectionPage {
    constructor(driver) {
        this.driver = driver;
        this.hubName = (process.env.HUB_NAME || 'Bhiwandi Central Hub').trim();
    }

    xpathLiteral(value) {
        if (!value.includes("'")) return `'${value}'`;
        if (!value.includes('"')) return `"${value}"`;
        const parts = value.split("'");
        return `concat(${parts.map((part, index) =>
            `${index ? `,"'",` : ''}'${part}'`
        ).join(',')})`;
    }

    async findHubElement() {
        const hubText = this.xpathLiteral(this.hubName);
        const candidates = [
            By.xpath(
                `//*[self::button or self::label or @role='button' or ` +
                `@role='radio' or @role='option'][normalize-space(.)=${hubText}]`
            ),
            By.xpath(`//*[normalize-space(text())=${hubText}]`)
        ];

        for (const locator of candidates) {
            const elements = await this.driver.findElements(locator);
            for (const element of elements) {
                if (await element.isDisplayed()) return element;
            }
        }
        return null;
    }

    async selectConfiguredHub() {
        const driver = this.driver;
        console.log('Waiting for hub selection page...');
        console.log('Configured hub:', this.hubName);

        // User onboarding may still need to be completed before this page appears.
        await driver.wait(async () => {
            const url = await driver.getCurrentUrl();
            if (url.includes('/app/dashboard')) return true;
            return Boolean(await this.findHubElement());
        }, 180000, 'Hub selection page did not appear. Complete any pending onboarding screens.');

        let currentUrl = await driver.getCurrentUrl();
        if (currentUrl.includes('/app/dashboard')) {
            console.log('Dashboard already opened.');
            return;
        }

        const hubElement = await driver.wait(
            async () => await this.findHubElement(),
            20000,
            `Configured hub was not found: ${this.hubName}`
        );

        await driver.wait(until.elementIsVisible(hubElement), 10000);
        console.log('Selecting hub:', this.hubName);
        await hubElement.click();

        const launchButton = By.xpath(
            "//*[self::button or @role='button'][" +
            "contains(translate(normalize-space(.)," +
            "'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz')," +
            "'launch operations dashboard') or " +
            "contains(translate(normalize-space(.)," +
            "'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz')," +
            "'enter operational dashboard')]"
        );

        await driver.wait(
            until.elementLocated(launchButton),
            15000,
            'Launch Operations Dashboard button was not found.'
        );

        const button = await driver.findElement(launchButton);
        await driver.wait(until.elementIsEnabled(button), 15000);
        console.log('Launching Operations Dashboard...');
        await button.click();

        await driver.wait(async () => {
            currentUrl = await driver.getCurrentUrl();
            return currentUrl.includes('/app/dashboard');
        }, 60000, 'Operations Dashboard did not open after hub selection.');

        console.log('Hub selection completed successfully.');
        console.log('Selected hub:', this.hubName);
        console.log('Dashboard URL:', currentUrl);
    }
}

module.exports = { HubSelectionPage };
