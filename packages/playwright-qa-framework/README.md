# @qarp/playwright-qa-framework

Reusable Playwright QA Automation Framework NPM package extracted cleanly from **QARP**.

## Installation

```bash
# Install directly from GitHub package branch (#pkg) — no npmjs account needed:
npm install github:QA-Rajendra/qarp_Playwright_Framework_Guide#pkg
npm install -D @playwright/test
npx qarp-qa init

# Or once published on npmjs.com:
npm install @qarp/playwright-qa-framework
```

## Automatic Terminal Syntax Checking

Scaffolded projects automatically include a `pretest` hook (`npx qarp-qa syntax --no-list`) so syntax errors are caught before browsers launch:

```bash
npm run qa:ui            # Open the interactive QARP Project UI & Framework Explorer
npm run qa:syntax        # Run node --check + local eslint + playwright test --list
npm run qa:syntax:watch  # Live re-check whenever you save .js/.mjs/.cjs files
npm test                 # Automatically runs pretest syntax check before tests
```

## Launch QARP UI Directly in Any Project via NPX

```bash
# Inside a brand-new folder (auto-initializes files + opens QARP UI):
npx -p github:QA-Rajendra/qarp_Playwright_Framework_Guide#pkg qarp-qa ui --auto-init

# Inside an already-installed project:
npx qarp-qa ui
```

## Subpath Exports

- `@qarp/playwright-qa-framework` — Full framework barrel
- `@qarp/playwright-qa-framework/config` — `loadEnvConfig`
- `@qarp/playwright-qa-framework/fixtures` — `createBaseFixtures`, `test`, `expect`, `logger`
- `@qarp/playwright-qa-framework/pages` — `BasePage`, `LoginPage`
- `@qarp/playwright-qa-framework/utils` — `Logger`, `WaitUtils`, `generateUniqueUser`, `getDateButtonLocator`, `VerificationUtils`, `CleanupManager`, `tagUtils`, `attachNetworkInterceptor`, `testUtils`, `authNavigation`
- `@qarp/playwright-qa-framework/reporter` — `CustomHTMLReporter`
- `@qarp/playwright-qa-framework/teardown` — `globalTeardown`
