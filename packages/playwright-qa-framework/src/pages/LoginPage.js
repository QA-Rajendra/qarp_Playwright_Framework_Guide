const { BasePage } = require('./BasePage');

/**
 * Configurable reusable LoginPage supporting email/password login and sidebar expansion.
 */
class LoginPage extends BasePage {
  constructor(page, selectors = {}) {
    super(page);
    this.selectors = {
      email: 'input[type="email"], input[name="email"]',
      password: 'input[type="password"], input[name="password"]',
      submit: 'button[type="submit"], button:has-text("Sign In"), button:has-text("Login")',
      sidebar: 'aside, nav[aria-label*="sidebar" i]',
      sidebarToggle: 'button[aria-label*="sidebar" i], button[data-sidebar="trigger"]',
      ...selectors,
    };

    this.emailInput = page.locator(this.selectors.email).first();
    this.passwordInput = page.locator(this.selectors.password).first();
    this.submitButton = page.locator(this.selectors.submit).first();
  }

  async login(email, password, loginUrl = null) {
    if (loginUrl) {
      await this.goto(loginUrl);
    }
    await this.fill(this.emailInput, email);
    await this.fill(this.passwordInput, password);
    await this.click(this.submitButton);
    await this.waitForPageReady();
  }

  async ensureSidebarExpanded() {
    const sidebar = this.page.locator(this.selectors.sidebar).first();
    const visible = await sidebar.isVisible({ timeout: 2000 }).catch(() => false);
    if (!visible) return;
    const box = await sidebar.boundingBox().catch(() => null);
    if (box && box.width < 100) {
      const toggle = this.page.locator(this.selectors.sidebarToggle).first();
      if (await toggle.isVisible({ timeout: 1000 }).catch(() => false)) {
        await this.click(toggle);
      }
    }
  }
}

module.exports = { LoginPage };
