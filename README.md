# @qarp/playwright-qa-framework

Reusable Playwright QA Automation Framework NPM package extracted cleanly from **QARP**.

## Installation

```bash
npm install @qarp/playwright-qa-framework
npm install -D @playwright/test
npx @qarp/playwright-qa-framework init
```

## Subpath Exports

- `@qarp/playwright-qa-framework` — Full framework barrel
- `@qarp/playwright-qa-framework/config` — `loadEnvConfig`
- `@qarp/playwright-qa-framework/fixtures` — `createBaseFixtures`, `test`, `expect`, `logger`
- `@qarp/playwright-qa-framework/pages` — `BasePage`, `LoginPage`
- `@qarp/playwright-qa-framework/utils` — `Logger`, `WaitUtils`, `generateUniqueUser`, `getDateButtonLocator`, `VerificationUtils`, `CleanupManager`, `tagUtils`, `attachNetworkInterceptor`, `testUtils`, `authNavigation`
- `@qarp/playwright-qa-framework/reporter` — `CustomHTMLReporter`
- `@qarp/playwright-qa-framework/teardown` — `globalTeardown`
