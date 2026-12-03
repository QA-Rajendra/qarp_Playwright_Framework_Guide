const path = require('path');
const { defineConfig, devices } = require('@playwright/test');
const { loadEnvConfig } = require('__QARP_PACKAGE__/config');

const envConfig = loadEnvConfig(__dirname);
const reportDir = path.resolve(__dirname, 'reports');

module.exports = defineConfig({
  testDir: './tests',
  workers: 1,
  timeout: 120_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  globalTeardown: require.resolve('__QARP_PACKAGE__/teardown'),
  outputDir: path.join(reportDir, 'failure'),
  reporter: [
    ['list'],
    ['__QARP_PACKAGE__/reporter', { outputDir: path.join(reportDir, 'custom') }],
    ['html', { open: 'never', outputFolder: path.join(reportDir, 'results') }],
  ],
  use: {
    baseURL: envConfig.baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: envConfig.videoMode,
    launchOptions: {
      slowMo: envConfig.slowMo,
    },
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
