const { BasePage } = require('__QARP_PACKAGE__/pages');

/**
 * Example project-specific Page Object extending reusable BasePage from NPM package.
 */
class DashboardPage extends BasePage {
  constructor(page) {
    super(page);
    this.header = page.locator('header, aside, main').first();
    this.primaryCta = page.getByRole('button').first();
  }

  async openHome() {
    await this.goto('/');
    await this.waitForPageReady();
  }
}

module.exports = { DashboardPage };
