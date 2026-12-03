const { WaitUtils } = require('../utils/WaitUtils');

/**
 * Shared parent Page Object encapsulating common waits and locator interactions.
 */
class BasePage {
  constructor(page) {
    if (!page) {
      throw new Error('A Playwright page instance is required for BasePage.');
    }
    this.page = page;
  }

  async waitForVisible(locator, timeout = 10_000) {
    await locator.waitFor({ state: 'visible', timeout });
  }

  async click(locator, options = {}) {
    await WaitUtils.smartClick(locator, options);
  }

  async fill(locator, value, options = {}) {
    await WaitUtils.smartFill(locator, value, options);
  }

  async waitForPageReady(options) {
    await WaitUtils.waitForPageLoad(this.page, options);
  }

  async pause(milliseconds = 300) {
    await WaitUtils.pause(this.page, milliseconds);
  }

  async goto(url, waitUntil = 'domcontentloaded') {
    await this.page.goto(url, { waitUntil });
  }
}

module.exports = { BasePage };
