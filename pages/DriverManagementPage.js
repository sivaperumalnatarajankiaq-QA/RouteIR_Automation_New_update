const fs = require('node:fs');
const path = require('node:path');
const { validDriver, invalidData } = require('../test-data/driver-data');

const workbookCases = require('../test-data/manual-test-cases.json');

class DriverManagementPage {
  constructor(page) { this.page = page; }

  async openDriverManagement() {
    const menu = this.page.getByRole('link', { name: /driver management/i });
    await menu.click();
    await this.page.getByRole('heading', { name: /^drivers$/i }).waitFor({ state: 'visible' });
  }

  async openAddDriverForm() {
    await this.page.getByRole('button', { name: /add driver/i }).click();
    await this.page.getByRole('dialog').waitFor({ state: 'visible' });
  }

  dialog() { return this.page.getByRole('dialog'); }

  async fillField(label, value) {
    const field = this.dialog().getByLabel(label, { exact: false });
    await field.fill(String(value));
  }

  async fillValidDriver({ onlyMandatory = false, skipLicenceClass = false } = {}) {
    const suffix = Date.now().toString().slice(-6);
    await this.fillField(/full legal name|name/i, `RouteIQ QA Driver ${suffix}`);
    await this.fillField(/contact mobile|mobile number/i, `91${suffix.padStart(8, '0')}`.slice(-10));
    await this.fillField(/emergency contact/i, `80${suffix.padStart(8, '0')}`.slice(-10));
    await this.fillField(/driving licence number|licence number/i, `MH042019${suffix.padStart(7, '0')}`);
    await this.fillField(/licence expiry/i, validDriver.licenceExpiry);
    if (!onlyMandatory) {
      await this.fillField(/date of birth/i, validDriver.dateOfBirth);
      await this.fillField(/aadhaar/i, validDriver.aadhaar);
    }
    if (!skipLicenceClass) await this.selectLicenceClass(validDriver.licenceClass);
    if (!onlyMandatory) {
      await this.selectOptionOrClick(/terminal node|terminal/i, validDriver.terminal);
      await this.selectOptionOrClick(/operational corridor|corridor|zone/i, validDriver.corridor);
      await this.selectOptionOrClick(/shift/i, validDriver.shift);
    }
  }

  async selectOptionOrClick(label, value) {
    const control = this.dialog().getByLabel(label, { exact: false }).first();
    if (await control.count()) {
      const tag = await control.evaluate(el => el.tagName.toLowerCase());
      if (tag === 'select') return control.selectOption({ label: value }).catch(() => control.selectOption(value));
      return control.click();
    }
    await this.dialog().getByRole('button', { name: new RegExp(value, 'i') }).click();
  }

  async selectLicenceClass(value) {
    const option = this.dialog().getByRole('button', { name: new RegExp(value, 'i') });
    await option.click();
  }

  async submit() {
    await this.dialog().getByRole('button', { name: /^add driver$/i }).click();
  }

  async bodyText() { return this.page.locator('body').innerText(); }

  async executeWorkbookCase(tcId) {
    const record = workbookCases.find(item => item.id === tcId);
    if (!record) throw new Error(`Workbook test case ${tcId} was not found.`);
    const n = Number(tcId.split('-')[1]);

    await this.openAddDriverForm();

    // All TC-022..TC-061 are Add Driver form/field validations in the supplied workbook.
    if (n === 22) {
      await this.fillValidDriver();
      await this.submit();
      return this.checkPositive(tcId);
    }
    if (n === 23) {
      await this.fillValidDriver({ onlyMandatory: true });
      await this.submit();
      return this.checkPositive(tcId);
    }
    if (n === 24) {
      await this.submit();
      return this.checkNegative(tcId, /required|mandatory|please fill|select/i);
    }

    if ([36,37,38,50].includes(n)) {
      throw new Error(`${tcId} requires a pre-seeded organisation/driver fixture. Prepare the exact precondition in the QA tenant before enabling this case.`);
    }

    if ([56,57,58,59,60,61].includes(n)) {
      await this.fillValidDriver({ skipLicenceClass: true });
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
      41: ['Emergency Contact Number', await this.valueOf(/contact mobile|mobile number/i)],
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

    if ([56,57,58,59,60].includes(n)) {
      const classes = {56:['LCV'],57:['HGV'],58:['3-Wheeler'],59:['Hazmat'],60:['LCV','HGV']};
      for (const cls of classes[n]) await this.selectLicenceClass(cls);
      if (n === 60) {
        const lcv = this.dialog().getByRole('button', { name: /LCV/i });
        if (await lcv.count()) await lcv.click();
      }
      await this.submit();
      return this.checkPositive(tcId);
    }
    if (n === 61) {
      await this.submit();
      return this.checkNegative(tcId, /licence class|select.*class|required/i);
    }

    const override = overrides[n];
    if (override) {
      await this.fillField(new RegExp(override[0], 'i'), override[1]);
    }
    await this.submit();

    if ([29,42,45,47,51,54].includes(n)) return this.checkPositive(tcId);
    return this.checkNegative(tcId, /required|valid|duplicate|different|expired|licence|aadhaar|mobile|name|date|limit|error/i);
  }

  async valueOf(label) {
    return this.dialog().getByLabel(label, { exact: false }).inputValue();
  }
  dateYearsAgo(years) {
    const d = new Date(); d.setFullYear(d.getFullYear() - years);
    return this.formatDate(d);
  }
  today() { return this.formatDate(new Date()); }
  yesterday() { const d = new Date(); d.setDate(d.getDate()-1); return this.formatDate(d); }
  formatDate(d) {
    return `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`;
  }

  async checkPositive(tcId) {
    await this.page.waitForTimeout(700);
    const body = await this.bodyText();
    const dialogOpen = await this.dialog().isVisible().catch(() => false);
    const passed = /success|created|added/i.test(body) || !dialogOpen;
    return { tcId, passed, details: passed ? 'Success indication or form closure observed.' : 'Expected successful save was not observed.' };
  }

  async checkNegative(tcId, expectedText) {
    await this.page.waitForTimeout(300);
    const body = await this.bodyText();
    const dialogOpen = await this.dialog().isVisible().catch(() => false);
    const validationFound = expectedText.test(body);
    const errorNodes = this.dialog().locator('[role="alert"], [aria-invalid="true"], .error, [class*="text-red"]');
    const visibleErrorCount = await errorNodes.count().catch(() => 0);
    const passed = dialogOpen && (validationFound || visibleErrorCount > 0);
    return { tcId, passed, details: passed ? 'Form remained open and validation text was found.' : `Dialog open=${dialogOpen}; expected validation text found=${validationFound}.` };
  }
}
module.exports = { DriverManagementPage };
