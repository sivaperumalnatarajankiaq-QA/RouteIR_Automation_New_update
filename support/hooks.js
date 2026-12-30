require('dotenv').config();

const {
    BeforeAll,
    AfterAll,
    Before,
    After,
    Status,
    setDefaultTimeout
} = require('@cucumber/cucumber');

const { createDriver } = require('./driver');

setDefaultTimeout(120000);

let sharedDriver;

BeforeAll(async function () {
    console.log('Starting one Selenium browser for the test run...');
    sharedDriver = await createDriver();
    console.log('Selenium browser started successfully.');
});

Before(async function () {
    this.driver = sharedDriver;
});

After(async function (scenario) {
    if (scenario.result?.status === Status.FAILED && this.driver) {
        try {
            const image = Buffer.from(
                await this.driver.takeScreenshot(),
                'base64'
            );
            await this.attach(image, 'image/png');
            console.log('Failure screenshot attached.');
        } catch (error) {
            console.error('Could not attach failure screenshot:', error.message);
        }
    }
});

AfterAll(async function () {
    if (sharedDriver) {
        await sharedDriver.quit();
        sharedDriver = null;
        console.log('Selenium browser closed.');
    }
});
