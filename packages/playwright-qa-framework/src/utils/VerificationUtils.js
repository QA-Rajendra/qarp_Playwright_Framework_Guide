const { logger } = require('./Logger');

function resolveExpect() {
  return require('@playwright/test').expect;
}

/**
 * Wraps Playwright hard and soft assertions with contextual QA framework logging.
 */
class VerificationUtils {
  static async verifyVisible(locator, label = 'Element', { soft = false, timeout = 10_000 } = {}) {
    const expect = resolveExpect();
    const check = soft ? expect.soft(locator, `${label} should be visible`) : expect(locator, `${label} should be visible`);
    await check.toBeVisible({ timeout });
    logger.success(`Verified visible: ${label}`, 'Verify');
  }

  static async verifyText(locator, expectedText, { soft = false, timeout = 10_000 } = {}) {
    const expect = resolveExpect();
    const check = soft ? expect.soft(locator) : expect(locator);
    await check.toContainText(expectedText, { timeout });
    logger.success(`Verified text "${expectedText}"`, 'Verify');
  }

  static async verifyUrlContains(page, pattern, { soft = false, timeout = 10_000 } = {}) {
    const expect = resolveExpect();
    const regex = pattern instanceof RegExp ? pattern : new RegExp(String(pattern), 'i');
    const check = soft ? expect.soft(page) : expect(page);
    await check.toHaveURL(regex, { timeout });
    logger.success(`Verified URL matches ${regex}`, 'Verify');
  }
}

module.exports = { VerificationUtils };
