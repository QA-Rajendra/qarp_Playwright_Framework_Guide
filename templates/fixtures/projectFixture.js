const { createBaseFixtures } = require('__QARP_PACKAGE__/fixtures');
const { DashboardPage } = require('../pages/DashboardPage');

const { test: frameworkTest, expect, logger } = createBaseFixtures({
  loginSelectors: {
    email: 'input[type="email"]',
    password: 'input[type="password"]',
    submit: 'button[type="submit"]',
  },
});

/**
 * Project-specific fixture layer extending reusable core fixtures with project POMs.
 */
const test = frameworkTest.extend({
  dashboardPage: async ({ loggedInPage }, use) => {
    const dashboard = new DashboardPage(loggedInPage);
    await use(dashboard);
  },
});

module.exports = { test, expect, logger };
