require('dotenv').config();
const { Before, After, Status, setDefaultTimeout } = require('@cucumber/cucumber');
const { chromium } = require('playwright');

setDefaultTimeout(90000);

Before(async function () {
  this.browser = await chromium.launch({ headless: process.env.HEADLESS !== 'false' });
  this.context = await this.browser.newContext({ acceptDownloads: true });
  this.page = await this.context.newPage();
  this.page.setDefaultTimeout(12000);
});

After(async function ({ result }) {
  if (result?.status === Status.FAILED && this.page) {
    const shot = await this.page.screenshot({ fullPage: true });
    this.attach(shot, 'image/png');
  }
  await this.context?.close();
  await this.browser?.close();
});
