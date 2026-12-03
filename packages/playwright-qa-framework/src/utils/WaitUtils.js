const { logger } = require('./Logger');

/**
 * Reusable smart wait and interaction helpers wrapping Playwright Locators.
 */
class WaitUtils {
  static async pause(page, ms = 500) {
    if (!page || (typeof page.isClosed === 'function' && page.isClosed())) return;
    const waitMs = process.env.FAST_MODE === 'true' ? Math.min(ms, 50) : ms;
    await page.waitForTimeout(waitMs);
  }

  static async waitForPageLoad(page, { networkIdleTimeout = 2000 } = {}) {
    await page.waitForLoadState('domcontentloaded');
    await page.waitForLoadState('networkidle', { timeout: networkIdleTimeout }).catch(() => {
      logger.debug('Skipped extended networkidle wait (background polling detected).', 'WaitUtils');
    });
  }

  static async smartClick(locator, options = {}) {
    const { timeout = 10_000, force = false, scroll = true } = options;
    await locator.waitFor({ state: 'visible', timeout });
    if (scroll) {
      await locator.scrollIntoViewIfNeeded().catch(() => {});
    }
    await locator.click({ timeout, force });
  }

  static async smartFill(locator, value, options = {}) {
    const { timeout = 10_000, clearFirst = true } = options;
    await locator.waitFor({ state: 'visible', timeout });
    await locator.scrollIntoViewIfNeeded().catch(() => {});
    if (clearFirst) {
      await locator.clear().catch(() => {});
    }
    await locator.fill(String(value ?? ''), { timeout });
  }

  static async typeOtpSequentially(locator, otp, delay = 100) {
    await locator.waitFor({ state: 'visible', timeout: 10_000 });
    await locator.click();
    await locator.pressSequentially(String(otp), { delay });
  }

  static async waitForLoadingToDisappear(page, selector = '[data-testid="spinner"], .animate-spin', timeout = 15_000) {
    const spinner = page.locator(selector).first();
    const visible = await spinner.isVisible({ timeout: 500 }).catch(() => false);
    if (visible) {
      await spinner.waitFor({ state: 'hidden', timeout }).catch(() => {});
    }
  }
}

module.exports = { WaitUtils };
