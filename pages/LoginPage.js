class LoginPage {
  constructor(page) {
    this.page = page;
    // Confirm these accessible labels in the live app; adjust here only if the UI differs.
    this.orgCode = page.getByLabel(/organisation code|organization code/i);
    this.email = page.getByLabel(/work email|email/i);
    this.password = page.getByLabel(/password/i);
    this.loginButton = page.getByRole('button', { name: /^login$/i });
  }

  async open() {
    const baseUrl = process.env.BASE_URL || 'https://dpi2n8geyjp6x.cloudfront.net/auth/login';
    await this.page.goto(baseUrl);
  }

  async loginFromEnv() {
    await this.orgCode.fill(process.env.ORGANIZATION_CODE || '');
    await this.email.fill(process.env.WORK_EMAIL || '');
    await this.password.fill(process.env.PASSWORD || '');
    await this.loginButton.click();
    await this.page.waitForLoadState('domcontentloaded');
  }
}
module.exports = { LoginPage };
