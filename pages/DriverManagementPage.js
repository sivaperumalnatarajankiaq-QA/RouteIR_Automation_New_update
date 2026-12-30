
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
        // The Driver Management page may use "Enroll New Driver" rather
        // than "Add Driver" for the button that opens the form.
        const openButton = By.xpath(
            "//button[contains(translate(normalize-space(.)," +
            "'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz')," +
            "'add driver') or " +
            "contains(translate(normalize-space(.)," +
            "'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz')," +
            "'enroll new driver')]"
        );

        await this.driver.wait(
            until.elementLocated(openButton),
            15000,
            'Add Driver / Enroll New Driver button was not found.'
        );

        await this.driver.wait(until.elementIsVisible(
            this.driver.findElement(openButton)
        ), 10000, 'Add Driver button is not visible.');

        await this.driver.findElement(openButton).click();
        console.log('Add Driver button clicked. Waiting for form...');

        const formHeading = By.xpath(
            "//*[self::h1 or self::h2 or self::h3]" +
            "[contains(translate(normalize-space(.)," +
            "'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz')," +
            "'enroll new driver')]"
        );

        await this.driver.wait(async () => {
            const headings = await this.driver.findElements(formHeading);
            for (const heading of headings) {
                if (await heading.isDisplayed()) return true;
            }
            return false;
        }, 15000, 'Enroll New Driver form heading did not become visible.');

        console.log('Enroll New Driver form detected.');
    }

    async isAddDriverFormOpen() {
        const formHeading = By.xpath(
            "//*[self::h1 or self::h2 or self::h3]" +
            "[contains(translate(normalize-space(.)," +
            "'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz')," +
            "'enroll new driver')]"
        );

        const headings = await this.driver.findElements(formHeading);
        for (const heading of headings) {
            if (await heading.isDisplayed()) return true;
        }
        return false;
    }

    async formContainer() {
        // Find the nearest ancestor containing the form's submit button.
        const heading = await this.driver.wait(
            until.elementLocated(By.xpath(
                "//*[self::h1 or self::h2 or self::h3]" +
                "[contains(translate(normalize-space(.)," +
                "'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz')," +
                "'enroll new driver')]"
            )),
            10000,
            'Enroll New Driver heading was not found.'
        );

        const candidates = await heading.findElements(By.xpath(
            "./ancestor::*[.//button[normalize-space()='Add Driver']][1]"
        ));
        if (candidates.length) return candidates[0];

        // Fallback: the form may not be wrapped in a dialog or a single div.
        return this.driver.findElement(By.css('body'));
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
        const tag = (await control.getTagName()).toLowerCase();
        const requested = String(value ?? '')
            .trim()
            .replace(/\s+/g, ' ')
            .toLowerCase();

        if (!requested) {
            throw new Error(`No selection value was supplied for field: ${label}`);
        }

        if (tag === 'select') {
            // RouteIQ initially displays "Loading hubs..." in this dropdown.
            // Wait for the asynchronous options request to populate the select.
            const isPlaceholder = text => {
                const normalized = String(text || '').trim();
                return !normalized ||
                    /^(loading\b|select\b|choose\b|please select\b|no .+ available\b|--)/i.test(normalized);
            };

            let optionsLoaded = false;

            try {
                await this.driver.wait(async () => {
                    const options = await control.findElements(By.css('option'));

                    for (const option of options) {
                        const optionText = (await option.getText()).trim();
                        const optionValue = (await option.getAttribute('value') || '').trim();

                        if (!isPlaceholder(optionText) ||
                            (optionValue && !isPlaceholder(optionValue))) {
                            return true;
                        }
                    }

                    return false;
                }, 30000, `Options for ${label} are still loading.`);

                optionsLoaded = true;
            } catch (_) {
                // Capture the current options below for a useful diagnostic.
            }

            const optionElements = await control.findElements(By.css('option'));
            const availableOptions = [];

            for (const option of optionElements) {
                const optionText = (await option.getText())
                    .trim()
                    .replace(/\s+/g, ' ');
                const optionValue = (await option.getAttribute('value') || '').trim();

                if (!isPlaceholder(optionText) ||
                    (optionValue && !isPlaceholder(optionValue))) {
                    availableOptions.push({
                        text: optionText,
                        value: optionValue,
                        element: option
                    });
                }
            }

            const optionSummary = availableOptions.length
                ? availableOptions.map(option =>
                    `- text="${option.text}" | value="${option.value}"`
                ).join('\n')
                : optionElements.length
                    ? (await Promise.all(optionElements.map(async option =>
                        `- text="${(await option.getText()).trim()}" | value="${await option.getAttribute('value') || ''}"`
                    ))).join('\n')
                    : '(no option elements found)';

            if (!optionsLoaded || availableOptions.length === 0) {
                throw new Error(
                    `Dropdown options for field "${label}" did not finish loading within 30 seconds. ` +
                    `Current options:\n${optionSummary}`
                );
            }

            // Prefer exact matches against visible text or option value.
            let matches = availableOptions.filter(option =>
                option.text.toLowerCase() === requested ||
                option.value.toLowerCase() === requested
            );

            // Allow a partial match only when it identifies one option.
            if (matches.length === 0) {
                matches = availableOptions.filter(option => {
                    const optionText = option.text.toLowerCase();
                    const optionValue = option.value.toLowerCase();

                    return (
                        (optionText.length > 2 && optionText.includes(requested)) ||
                        (optionValue.length > 2 && optionValue.includes(requested)) ||
                        (requested.length > 2 && requested.includes(optionText) && optionText.length > 2)
                    );
                });
            }

            if (matches.length === 1) {
                await matches[0].element.click();
                console.log(
                    `Selected ${label}: ${matches[0].text || matches[0].value}`
                );
                return;
            }

            if (matches.length > 1) {
                throw new Error(
                    `Dropdown selection for field "${label}" is ambiguous for "${value}". ` +
                    `Matching options:\n${matches.map(option =>
                        `- ${option.text} (${option.value})`
                    ).join('\n')}\nAll available options:\n${optionSummary}`
                );
            }

            console.error(
                `Requested dropdown value "${value}" was not found for field "${label}". ` +
                `Available options:\n${optionSummary}`
            );

            throw new Error(
                `Option not found for field "${label}": "${value}". ` +
                `The dropdown finished loading, but the requested option is not present. ` +
                `See the available options printed above.`
            );
        }

        // For custom dropdown controls, try a button option.
        const safeValue = String(value).replace(/'/g, "\\'");
        const option = By.xpath(
            `//button[contains(translate(normalize-space(.),` +
            `'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz'),` +
            `'${safeValue.toLowerCase()}')]`
        );

        await this.driver.wait(
            until.elementLocated(option),
            10000,
            `Option "${value}" was not found for field "${label}".`
        );
        await this.driver.findElement(option).click();
        console.log(`Selected ${label}: ${value}`);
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
        const button = By.xpath(
            "//button[normalize-space()='Add Driver']"
        );

        await this.driver.wait(
            until.elementLocated(button),
            10000,
            'Add Driver submit button was not found.'
        );

        const submitButton = await this.driver.findElement(button);
        await this.driver.wait(
            until.elementIsVisible(submitButton),
            10000,
            'Add Driver submit button is not visible.'
        );

        await submitButton.click();
        console.log('Add Driver form submitted.');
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
        const formOpen = await this.isAddDriverFormOpen();

        const successMessageFound = /success|created|added/i.test(body);
        const passed = successMessageFound || !formOpen;

        return {
            tcId,
            passed,
            details: passed
                ? 'Success indication or form closure observed.'
                : 'Expected successful save was not observed; the form is still open.'
        };
    }

    async checkNegative(tcId, expectedText) {
        await this.driver.sleep(300);

        const body = await this.bodyText();
        const formOpen = await this.isAddDriverFormOpen();
        const validationFound = expectedText.test(body);

        const errorNodes = await this.driver.findElements(
            By.css(
                '[role="alert"], [aria-invalid="true"], .error, ' +
                '[class*="text-red"], [class*="invalid"], [class*="error"]'
            )
        );

        let visibleErrorCount = 0;
        for (const node of errorNodes) {
            try {
                if (await node.isDisplayed()) visibleErrorCount++;
            } catch (_) {
                // Ignore elements removed during a validation rerender.
            }
        }

        const passed = formOpen && (validationFound || visibleErrorCount > 0);

        return {
            tcId,
            passed,
            details: passed
                ? 'Form remained open and validation was found.'
                : `Form open=${formOpen}; expected validation text found=${validationFound}; visible error count=${visibleErrorCount}.`
        };
    }

}

module.exports = { DriverManagementPage };
