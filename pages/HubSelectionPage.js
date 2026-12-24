class HubSelectionPage {
  constructor(page) {
    this.page = page;
    this.hubName = process.env.HUB_NAME || '';
  }

  async selectConfiguredHub() {
    if (!this.hubName) throw new Error('Set HUB_NAME in .env before running tests.');
    // Update this locator if the hub is rendered as a card, radio, or dropdown.
    const hub = this.page.getByText(this.hubName, { exact: true });
    await hub.waitFor({ state: 'visible' });
    await hub.click();

    const continueButton = this.page.getByRole('button', { name: /continue|proceed|select hub/i });
    if (await continueButton.isVisible().catch(() => false)) await continueButton.click();
  }
}
module.exports = { HubSelectionPage };
