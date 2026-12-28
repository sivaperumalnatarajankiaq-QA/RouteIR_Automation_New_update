
require('dotenv').config();

const {
    Before,
    After,
    Status,
    setDefaultTimeout
} = require('@cucumber/cucumber');

const { createDriver } = require('./driver');

setDefaultTimeout(90000);

// Launch Selenium browser before every scenario
Before(async function () {

    console.log('Starting Selenium browser...');

    this.driver = await createDriver();

    console.log('Selenium browser started successfully');

});

// Capture screenshot on failure and close browser
After(async function (scenario) {

    try {

        if (
            scenario.result?.status === Status.FAILED &&
            this.driver
        ) {

            const screenshot = Buffer.from(
                await this.driver.takeScreenshot(),
                'base64'
            );

            await this.attach(screenshot, 'image/png');

            console.log('Failure screenshot attached');
        }

    } finally {

        if (this.driver) {

            await this.driver.quit();

            this.driver = null;

            console.log('Selenium browser closed');
        }
    }

});
