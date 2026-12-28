
const { until } = require('selenium-webdriver');

class HubSelectionPage {
    constructor(driver) {
        this.driver = driver;
    }

    async selectConfiguredHub() {
        const driver = this.driver;

        console.log('Waiting for manual onboarding and hub selection...');
        console.log('Complete all onboarding steps in Chrome.');
        console.log('Then enter the Operations Dashboard.');

        await driver.wait(
            async () => {
                const currentUrl = await driver.getCurrentUrl();

                console.log('Current page:', currentUrl);

                // Do not continue while still on login or onboarding
                return (
                    !currentUrl.includes('/auth/login') &&
                    !currentUrl.includes('/auth/onboarding/')
                );
            },
            180000,
            'Please complete login, onboarding and hub selection within 3 minutes.'
        );

        console.log('Operations Dashboard navigation detected!');
        console.log('Dashboard URL:', await driver.getCurrentUrl());
    }
}

module.exports = { HubSelectionPage };
