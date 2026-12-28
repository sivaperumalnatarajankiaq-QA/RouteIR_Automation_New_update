
const { createDriver } = require('./features/support/driver');

async function testBrowser() {
    let driver;

    try {
        console.log('Starting Selenium browser test...');

        // Launch Chrome
        driver = await createDriver();

        console.log('Chrome launched successfully!');

        // Open RouteIQ login page
        await driver.get(
            'https://dpi2n8geyjp6x.cloudfront.net/auth/login'
        );

        console.log('RouteIQ login page opened!');

        // Capture page information
        const title = await driver.getTitle();
        const url = await driver.getCurrentUrl();

        console.log('Page Title:', title);
        console.log('Current URL:', url);

        console.log('SELENIUM SMOKE TEST PASSED');

    } catch (error) {

        console.error('SELENIUM TEST FAILED:');
        console.error(error);

    } finally {

        if (driver) {
            await driver.quit();
            console.log('Chrome browser closed.');
        }
    }
}

testBrowser();
