const { test, expect } = require('../fixtures/projectFixture');
const { generateUniqueUser, VerificationUtils, tagUtils, cleanupManager } = require('__QARP_PACKAGE__/utils');
const { departmentMeta, sampleRoutes } = require('../data/sampleData');

test.describe(`${departmentMeta.departmentCode} Smoke Suite`, () => {
  test(
    `TC-SMOKE-01 Verify framework integration ${tagUtils.SMOKE}`,
    async ({ page, logger }) => {
      const user = generateUniqueUser();
      logger.info(`Prepared demo user: ${user.email}`, 'SmokeTest');

      // Example check (point DEV_URL in .env to your application under test)
      await page.setContent(`
        <main>
          <h1>${departmentMeta.programName}</h1>
          <p>Demo student: ${user.firstName} ${user.lastName}</p>
        </main>
      `);

      await VerificationUtils.verifyVisible(page.locator('h1'), 'Program Heading');
      await expect(page.locator('h1')).toContainText(departmentMeta.programName);

      cleanupManager.register('smoke-user', { email: user.email, route: sampleRoutes.dashboardPath });
    }
  );
});
