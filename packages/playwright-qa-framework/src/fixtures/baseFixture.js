const fs = require('fs');
const path = require('path');
const { loadEnvConfig } = require('../config/env');
const { LoginPage } = require('../pages/LoginPage');
const { logger } = require('../utils/Logger');
const { attachNetworkInterceptor } = require('../utils/networkInterceptor');
const testUtils = require('../utils/testUtils');

function resolvePlaywright() {
  try {
    return require('@playwright/test');
  } catch (err) {
    throw new Error(
      `Peer dependency "@playwright/test" is required to use fixtures. Install it with: npm install -D @playwright/test (${err.message})`
    );
  }
}

async function restoreAuthSession(context, authFile, maxAgeMs) {
  if (!fs.existsSync(authFile)) return false;
  try {
    const stats = fs.statSync(authFile);
    if (Date.now() - stats.mtimeMs >= maxAgeMs) return false;
    const authData = JSON.parse(fs.readFileSync(authFile, 'utf8'));
    let applied = false;

    if (Array.isArray(authData.cookies) && authData.cookies.length > 0) {
      await context.addCookies(authData.cookies);
      applied = true;
    }

    if (Array.isArray(authData.origins)) {
      for (const origin of authData.origins) {
        if (Array.isArray(origin.localStorage) && origin.localStorage.length > 0) {
          await context.addInitScript(({ items }) => {
            try {
              for (const item of items) {
                window.localStorage.setItem(item.name, item.value);
              }
            } catch {
              // Ignore storage access restrictions
            }
          }, { items: origin.localStorage });
          applied = true;
        }
      }
    }
    return applied;
  } catch {
    return false;
  }
}

/**
 * Builds reusable Playwright test fixtures with auto-logging, network interception,
 * and .auth/session.json caching (cookies + localStorage).
 */
function createBaseFixtures(options = {}) {
  const { test: base, expect } = resolvePlaywright();
  const maxSessionAgeMs = options.maxSessionAgeMs || 2 * 60 * 60 * 1000;
  const loginSelectors = options.loginSelectors || {};

  const test = base.extend({
    autoWaitOnFailure: [
      async ({}, use, testInfo) => {
        await use();
        if (
          testInfo.status !== testInfo.expectedStatus &&
          (process.env.WAIT_ON_FAILURE === 'true' || process.env.WAIT_ON_FAILURE_MS)
        ) {
          await testUtils.waitOnFailure(testInfo, 15_000);
        }
      },
      { auto: true },
    ],

    logger: async ({}, use, testInfo) => {
      logger.info(`TEST START: ${testInfo.title}`, 'TestRunner');
      const startTime = Date.now();
      await use(logger);
      const duration = ((Date.now() - startTime) / 1000).toFixed(2);
      if (testInfo.status === 'passed') {
        logger.success(`TEST PASSED: ${testInfo.title} (${duration}s)`, 'TestRunner');
      } else {
        logger.error(`TEST FAILED: ${testInfo.title} (${duration}s)`, testInfo.error, 'TestRunner');
      }
      await logger.attachLogToTest(testInfo);
    },

    page: async ({ page, logger: activeLogger }, use) => {
      await attachNetworkInterceptor(page);
      await testUtils.logViewportInfo(page, activeLogger);
      await use(page);
    },

    loggedInPage: async ({ page, context, logger: activeLogger }, use) => {
      await attachNetworkInterceptor(page);
      await testUtils.logViewportInfo(page, activeLogger);

      const cfg = loadEnvConfig(options.projectRoot || process.cwd());
      const authFile = options.authFile || path.resolve(cfg.projectRoot, '.auth', 'session.json');
      let sessionValid = await restoreAuthSession(context, authFile, maxSessionAgeMs);

      if (sessionValid) {
        activeLogger.info('Reusing cached .auth/session.json state...', 'AuthFixture');
        await page.goto(cfg.baseURL || '/', { waitUntil: 'domcontentloaded' });
        if (page.url().includes('/login')) {
          sessionValid = false;
        }
      }

      if (!sessionValid) {
        const loginPage = new LoginPage(page, loginSelectors);
        activeLogger.info('Performing automated UI login for loggedInPage...', 'AuthFixture');
        if (!page.url().includes('/login')) {
          await page.goto(cfg.baseURL || '/', { waitUntil: 'domcontentloaded' });
        }
        const loginVisible = await loginPage.emailInput.isVisible({ timeout: 2000 }).catch(() => false);
        if (loginVisible || page.url().includes('/login')) {
          await loginPage.login(cfg.email, cfg.password);
        }
        try {
          fs.mkdirSync(path.dirname(authFile), { recursive: true });
          await context.storageState({ path: authFile });
        } catch (err) {
          activeLogger.warn(`Could not save .auth/session.json: ${err.message}`, 'AuthFixture');
        }
      }

      await use(page);
    },
  });

  return { test, expect, logger, ...testUtils };
}

let cachedDefault = null;
function getDefaultFixtures() {
  if (!cachedDefault) {
    cachedDefault = createBaseFixtures();
  }
  return cachedDefault;
}

module.exports = {
  createBaseFixtures,
  get test() { return getDefaultFixtures().test; },
  get expect() { return getDefaultFixtures().expect; },
  logger,
  ...testUtils,
};
