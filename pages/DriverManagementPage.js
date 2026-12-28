
const { By, until } = require('selenium-webdriver');

const { validDriver, invalidData } =
    require('../test-data/driver-data');

const workbookCases =
    require('../test-data/manual-test-cases.json');

class DriverManagementPage {

    constructor(driver) {
        this.driver = driver;
    }

    // Convert label text into a Selenium locator
    labelLocator(label) {
        const text = label instanceof RegExp
            ? label.source.replace(/\\s*\|\s*/g, ' ')
            : String(label);

        const words = text
            .replace(/[\\^$.*+?()[\]{}]/g, '')
            .split('|')
            .map(x => x.trim().toLowerCase())
            .filter(Boolean);

        const conditions = words.map(word =>
            `contains(translate(normalize-space(.),` +
            `'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz'),` +
            `'${word.replace(/'/g, '')}')`
        );

        return By.xpath(
            `//label[${conditions.join(' or ')}]`
        );
    }

    async findField(label) {
        const locator = this.labelLocator(label);

        const labels = await this.driver.findElements(locator);

        for (const labelElement of labels) {
            const id = await labelElement.getAttribute('for');

            if (id) {
                const fields = await this.driver.findElements(
                    By.id(id)
                );

                if (fields.length) return fields[0];
            }

            const nested = await labelElement.findElements(
                By.css('input, textarea, select')
            );

            if (nested.length) return nested[0];

            const following = await labelElement.findElements(
                By.xpath(
                    'following::input[1] | following::textarea[1] | following::select[1]'
                )
            );

            if (following.length) return following[0];
        }

        throw new Error(`Field not found for label: ${label}`);
    }

    async openDriverManagement() {

        const menu = By.xpath(
            "//a[contains(translate(normalize-space(.)," +
            "'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz')," +
            "'driver management')]"
        );

        await this.driver.wait(
            until.elementLocated(menu), 15000
        );

        await this.driver.findElement(menu).click();

        const heading = By.xpath(
            "//h1[normalize-space()='Drivers'] | " +
            "//h2[normalize-space()='Drivers']"
        );

        await this.driver.wait(
            until.elementLocated(heading), 15000
        );
    }

    async openAddDriverForm() {

        const button = By.xpath(
            "//button[contains(translate(normalize-space(.)," +
            "'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz')," +
            "'add driver')]"
        );

        await this.driver.wait(
            until.elementLocated(button), 15000
        );

        await this.driver.findElement(button).click();

        await this.driver.wait(async () => {
            const dialog = await this.driver.findElements(
                By.css('[role="dialog"]')
            );

            return dialog.length > 0 &&
                await dialog[0].isDisplayed();
        }, 10000);
    }

    async dialog() {
        const dialogs = await this.driver.findElements(
            By.css('[role="dialog"]')
        );

        if (!dialogs.length) {
            throw new Error('Add Driver dialog not found.');
        }

        return dialogs[0];
    }

    async fillField(label, value) {

        const field = await this.findField(label);

        await field.clear();

        if (value !== null && value !== undefined) {
            await field.sendKeys(String(value));
        }
    }

    async fillValidDriver({
        onlyMandatory = false,
        skipLicenceClass = false
    } = {}) {

        const suffix = Date.now().toString().slice(-6);

        await this.fillField(
            /full legal name|name/i,
            `RouteIQ QA Driver ${suffix}`
        );

        await this.fillField(
            /contact mobile|mobile number/i,
            `91${suffix.padStart(8, '0')}`.slice(-10)
        );

        await this.fillField(
            /emergency contact/i,
            `80${suffix.padStart(8, '0')}`.slice(-10)
        );

        await this.fillField(
            /driving licence number|licence number/i,
            `MH042019${suffix.padStart(7, '0')}`
        );

        await this.fillField(
            /licence expiry/i,
            validDriver.licenceExpiry
        );

        if (!onlyMandatory) {

            await this.fillField(
                /date of birth/i,
                validDriver.dateOfBirth
            );

            await this.fillField(
                /aadhaar/i,
                validDriver.aadhaar
            );
        }

        if (!skipLicenceClass) {
            await this.selectLicenceClass(
                validDriver.licenceClass
            );
        }

        if (!onlyMandatory) {

            await this.selectOptionOrClick(
                /terminal node|terminal/i,
                validDriver.terminal
            );

            await this.selectOptionOrClick(
                /operational corridor|corridor|zone/i,
                validDriver.corridor
            );

            await this.selectOptionOrClick(
                /shift/i,
                validDriver.shift
            );
        }
    }

    async selectOptionOrClick(label, value) {

        const control = await this.findField(label);

        const tag = await control.getTagName();

        if (tag === 'select') {

            const options = await control.findElements(
                By.css('option')
            );

            const matching = [];

            for (const option of options) {
                const text = await option.getText();
                const optionValue =
                    await option.getAttribute('value');

                if (
                    text.trim() === String(value) ||
                    optionValue === String(value)
                ) {
                    matching.push(option);
                }
            }

            if (!matching.length) {
                throw new Error(
                    `Option not found: ${value}`
                );
            }

            await matching[0].click();
            return;
        }

        const option = By.xpath(
            `//button[contains(translate(normalize-space(.),` +
            `'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz'),` +
            `'${String(value).toLowerCase()}')]`
        );

        await this.driver.findElement(option).click();
    }

    async selectLicenceClass(value) {

        const option = By.xpath(
            `//button[contains(translate(normalize-space(.),` +
            `'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz'),` +
            `'${String(value).toLowerCase()}')]`
        );

        await this.driver.findElement(option).click();
    }

    async submit() {

        const dialog = await this.dialog();

        const button = await dialog.findElement(
            By.xpath(
                ".//button[normalize-space()='Add Driver']"
            )
        );

        await button.click();
    }

    async bodyText() {
        return await this.driver.findElement(
            By.css('body')
        ).getText();
    }

    async executeWorkbookCase(tcId) {

        const record = workbookCases.find(
            item => item.id === tcId
        );

        if (!record) {
            throw new Error(
                `Workbook test case ${tcId} was not found.`
            );
        }

        const n = Number(tcId.split('-')[1]);

        await this.openAddDriverForm();

        if (n === 22) {
            await this.fillValidDriver();
            await this.submit();
            return this.checkPositive(tcId);
        }

        if (n === 23) {
            await this.fillValidDriver({
                onlyMandatory: true
            });
            await this.submit();
            return this.checkPositive(tcId);
        }

        if (n === 24) {
            await this.submit();
            return this.checkNegative(
                tcId,
                /required|mandatory|please fill|select/i
            );
        }

        if ([36, 37, 38, 50].includes(n)) {
            throw new Error(
                `${tcId} requires a pre-seeded organisation/driver fixture.`
            );
        }

        if ([56, 57, 58, 59, 60, 61].includes(n)) {
            await this.fillValidDriver({
                skipLicenceClass: true
            });
        } else {
            await this.fillValidDriver();
        }

        const overrides = {

            25: ['Full Legal Name', ''],
            26: ['Full Legal Name', invalidData.spacesName],
            27: ['Full Legal Name', invalidData.numericName],
            28: ['Full Legal Name', 'Tharun, Aravind, Arrivu'],
            29: ['Full Legal Name', 'K R Surya Narayanan'],
            30: ['Full Legal Name', invalidData.longName],

            31: ['Contact Mobile Number', ''],
            32: ['Contact Mobile Number', invalidData.shortMobile],
            33: ['Contact Mobile Number', invalidData.longMobile],
            34: ['Contact Mobile Number', invalidData.alphaMobile],
            35: ['Contact Mobile Number', invalidData.invalidMobile],

            39: ['Emergency Contact Number', ''],
            40: ['Emergency Contact Number', '12345'],
            41: [
                'Emergency Contact Number',
                await this.valueOf(/contact mobile|mobile number/i)
            ],

            42: ['Date of Birth', this.dateYearsAgo(18)],
            43: ['Date of Birth', invalidData.underAgeDob],
            44: ['Date of Birth', invalidData.futureDob],

            45: ['Aadhaar Card No', validDriver.aadhaar],
            46: ['Aadhaar Card No', invalidData.invalidAadhaar],

            47: ['Driving Licence Number', validDriver.licenceNumber],
            48: ['Driving Licence Number', ''],
            49: ['Driving Licence Number', invalidData.symbolLicence],

            51: ['Licence Expiry Date', validDriver.licenceExpiry],
            52: ['Licence Expiry Date', ''],
            53: ['Licence Expiry Date', this.yesterday()],
            54: ['Licence Expiry Date', this.today()],
            55: ['Licence Expiry Date', invalidData.malformedExpiry]
        };

        if ([56, 57, 58, 59, 60].includes(n)) {

            const classes = {
                56: ['LCV'],
                57: ['HGV'],
                58: ['3-Wheeler'],
                59: ['Hazmat'],
                60: ['LCV', 'HGV']
            };

            for (const cls of classes[n]) {
                await this.selectLicenceClass(cls);
            }

            if (n === 60) {
                await this.selectLicenceClass('LCV');
            }

            await this.submit();

            return this.checkPositive(tcId);
        }

        if (n === 61) {
            await this.submit();

            return this.checkNegative(
                tcId,
                /licence class|select.*class|required/i
            );
        }

        const override = overrides[n];

        if (override) {
            await this.fillField(
                new RegExp(override[0], 'i'),
                override[1]
            );
        }

        await this.submit();

        if ([29, 42, 45, 47, 51, 54].includes(n)) {
            return this.checkPositive(tcId);
        }

        return this.checkNegative(
            tcId,
            /required|valid|duplicate|different|expired|licence|aadhaar|mobile|name|date|limit|error/i
        );
    }

    async valueOf(label) {
        const field = await this.findField(label);
        return await field.getAttribute('value');
    }

    dateYearsAgo(years) {
        const date = new Date();
        date.setFullYear(date.getFullYear() - years);
        return this.formatDate(date);
    }

    today() {
        return this.formatDate(new Date());
    }

    yesterday() {
        const date = new Date();
        date.setDate(date.getDate() - 1);
        return this.formatDate(date);
    }

    formatDate(date) {
        return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
    }

    async checkPositive(tcId) {

        await this.driver.sleep(700);

        const body = await this.bodyText();

        const dialogs = await this.driver.findElements(
            By.css('[role="dialog"]')
        );

        const dialogOpen =
            dialogs.length > 0 &&
            await dialogs[0].isDisplayed();

        const passed =
            /success|created|added/i.test(body) ||
            !dialogOpen;

        return {
            tcId,
            passed,
            details: passed
                ? 'Success indication or form closure observed.'
                : 'Expected successful save was not observed.'
        };
    }

    async checkNegative(tcId, expectedText) {

        await this.driver.sleep(300);

        const body = await this.bodyText();

        const dialogs = await this.driver.findElements(
            By.css('[role="dialog"]')
        );

        const dialogOpen =
            dialogs.length > 0 &&
            await dialogs[0].isDisplayed();

        const validationFound =
            expectedText.test(body);

        let visibleErrorCount = 0;

        if (dialogOpen) {

            const errorNodes = await dialogs[0].findElements(
                By.css(
                    '[role="alert"], [aria-invalid="true"], .error, [class*="text-red"]'
                )
            );

            for (const node of errorNodes) {
                if (await node.isDisplayed()) {
                    visibleErrorCount++;
                }
            }
        }

        const passed =
            dialogOpen &&
            (validationFound || visibleErrorCount > 0);

        return {
            tcId,
            passed,
            details: passed
                ? 'Form remained open and validation was found.'
                : `Dialog open=${dialogOpen}; expected validation text found=${validationFound}.`
        };
    }
}

module.exports = { DriverManagementPage };
