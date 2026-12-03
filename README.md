# qarp_Playwright_Framework_Guide

npm install @qarp/playwright-qa-framework  : 

npm install -D @playwright/test   :
npx @qarp/playwright-qa-framework init   :
npx playwright install chromium    : 
npm test    :

**QARP — QA Framework Explain (12-Step Playwright Automation Guide)**

Interactive step-by-step Playwright QA framework learning web application & complete 12-Step Engineering Reference (English + Marathi), built with HTML5, CSS3, Vanilla JavaScript, Node.js, and Express.js using static data.

![12-Step Playwright QA Framework Roadmap](frontend/assets/images/12-step-roadmap.svg)

---

## Table of Contents

- [Web Application Setup (`QAframeworkExaplin`)](#web-application-setup-qaframeworkexaplin)
- [Visual Architecture Diagrams](#visual-architecture-diagrams)
- [Complete 12-Step Playwright Framework Guide + Full Code](#complete-12-step-playwright-framework-guide--full-code)
  - [Step 1: Create a New Playwright Project](#step-1-create-a-new-playwright-project)
  - [Step 2: Create .env and config/env.js](#step-2-create-env-and-configenvjs)
  - [Step 3: Create & Understand utils/ Helpers](#step-3-create--understand-utils-helpers)
  - [Step 4: Create fixtures/baseFixture.js](#step-4-create-fixturesbasefixturejs)
  - [Step 5: Page Object Model (pages/)](#step-5-page-object-model-pages)
  - [Step 6: Write final_generalUG_loopadmission.spec.js & Run](#step-6-write-final_generalug_loopadmissionspecjs--run)
  - [Step 7 (Final Step): Reports, Logs, Global Teardown & Debugging](#step-7-final-step-reports-logs-global-teardown--debugging)
  - [Step 8: Scaling to New Departments, Pre/Post Hooks, ESLint & CI/CD](#step-8-scaling-to-new-departments-prepost-hooks-eslint--cicd)
  - [Step 9: Advanced Framework Features](#step-9-advanced-framework-features)
  - [Step 10 (Capstone): Hands-On Practice & Daily QA Cheat Sheet](#step-10-capstone-hands-on-practice--daily-qa-cheat-sheet)
  - [Step 11: Building a New Test From Scratch (codegen → POM → Spec)](#step-11-building-a-new-test-from-scratch-codegen--pom--spec)
  - [Step 12: Playwright Framework Interview Q&A](#step-12-playwright-framework-interview-qa)
  - [12-Step Framework Short Revision & Starter Blueprint](#12-step-framework-short-revision--starter-blueprint)

---

## Web Application Setup (`QAframeworkExaplin`)

### Project Structure (VS Code Explorer Order)

```text
QAframeworkExaplin/
├── backend/
│   ├── config/          # Environment loader (no MongoDB — pure static mode)
│   ├── controllers/     # Express route handlers (steps, health, distribution)
│   ├── data/            # Static 13-step dataset & JSON distribution state
│   ├── routes/          # API routes (/api/steps, /api/distribution, /api/health)
│   ├── services/        # Search & reusable NPM packaging/CLI orchestration
│   └── server.js        # Express static & API server
├── frontend/
│   ├── assets/
│   │   ├── audio/       # step-1.mp3 .. step-13.mp3, bg-music.mp3, revision-mix.mp3
│   │   └── images/      # Visual SVG architecture & roadmap diagrams
│   ├── components/      # QARP UI modules + distribution/ (6 Framework Distribution pages)
│   ├── css/             # VS Code Dark+ & Light stylesheets
│   ├── js/              # App bootstrap, API client & distribution API
│   └── pages/           # index.html
├── packages/
│   └── playwright-qa-framework/
│       ├── bin/         # NPX CLI (`init`, `doctor`, `deps`)
│       ├── src/         # Reusable core (config, fixtures, pages, utils, reporter, teardown)
│       ├── templates/   # Project-specific consumer starter templates
│       └── package.json # @qarp/playwright-qa-framework manifest & exports
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

### Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env` from `.env.example` (set `PORT=5050` if port `5000` is in use):

   ```ini
   PORT=5050
   ```

3. Start the server:

   ```bash
   npm start
   ```

4. Open `http://localhost:5050` (or your configured `PORT`) in your browser.

---

## Visual Architecture Diagrams

| Diagram                    | Purpose                                                            | Preview                                                                                   |
| -------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| **12-Step Roadmap**        | 3-phase learning path from `package.json` to Interview Q&A         | [12-step-roadmap.svg](frontend/assets/images/12-step-roadmap.svg)                         |
| **VS Code Explorer Tree**  | Exact A–Z folder & file layout including all 14 `utils/` helpers   | [vscode-explorer-structure.svg](frontend/assets/images/vscode-explorer-structure.svg)     |
| **Fixture Lifecycle Flow** | `loggedInPage` & `await use(page)` pre/run/post execution timeline | [fixture-lifecycle-flow.svg](frontend/assets/images/fixture-lifecycle-flow.svg)           |
| **QARP Architecture**      | End-to-end data, POM, reporter & cleanup execution pipeline        | [qarp-framework-architecture.svg](frontend/assets/images/qarp-framework-architecture.svg) |
| **Short 5-File Blueprint** | Minimal starter Playwright framework template for new projects     | [short-5-file-framework.svg](frontend/assets/images/short-5-file-framework.svg)           |

---

## Complete 12-Step Playwright Framework Guide + Full Code

### Step 1: Create a New Playwright Project

> **नवीन Playwright प्रोजेक्ट तयार करणे**

#### Quick Notes (English & Marathi)

- **Run inside Testsuite/:** playwright.config.js and path.resolve("data/...") are relative to Testsuite/.
- **Never commit .env:** Keep real DEV_EMAIL, DEV_PASSWORD, and STATIC_OTP out of Git; share .env.example.
- **Keep workers: 1:** ERP flows run sequentially (Program → Faculty → Courses → Admission) to avoid race conditions.

#### 1. Prerequisites — _सुरुवातीला काय इंस्टॉल असावे?_

Before creating the project, verify your environment tools:

- **Node.js (LTS version — even numbers like v20/v22):** Runs JavaScript outside the browser and bundles both `npm` (package installer) and `npx` (command runner that executes local binaries like Playwright without global install conflicts).
- **VS Code:** Code editor where you inspect test specs, edit Page Objects, and open the integrated terminal (`Ctrl + ~`). Recommended extensions: _Playwright Test for VSCode_ & _ESLint_.

तुमच्या कॉम्प्युटरवर Node.js (LTS) आणि VS Code इंस्टॉल असणे आवश्यक आहे. टर्मिनलमध्ये `node -v` आणि `npm -v` टाईप करून चेक करा.

```bash
node -v
npm -v
```

> **Tip:** **Why npx instead of global install:** `npx playwright test` always runs the exact Playwright version pinned in this project's `package.json`, so two different projects never clash.

#### 2. Commands to Create the Project — _प्रोजेक्ट तयार करण्याच्या कमांड्स_

Open VS Code Terminal (`Ctrl + ~`) and run these commands step by step:

```bash
# 1. Create a new folder for your project (just like your "Testsuite" folder)
mkdir MyPlaywrightProject
# 2. Go inside that folder
cd MyPlaywrightProject
# 3. Initialize a brand-new Playwright project
npm init playwright@latest
```

##### Questions Playwright Asks During `npm init playwright@latest`

| Question on Screen                           | Recommended Answer              | का? (Why?)                                                                                                           |
| -------------------------------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Do you want to use TypeScript or JavaScript? | **JavaScript**                  | Your Testsuite project uses JavaScript (`.js`, `.spec.js`).                                                          |
| Where to put your end-to-end tests?          | **tests**                       | Creates the `tests/` folder (matches `testDir: './tests'`).                                                          |
| Add a GitHub Actions workflow?               | **false** (or true if using CI) | Optional CI file in `.github/`.                                                                                      |
| Install Playwright browsers?                 | **true**                        | Downloads Chromium, Firefox, WebKit browser binaries into local cache (`%USERPROFILE%\AppData\Local\ms-playwright`). |

> **Tip:** **Under the hood:** Playwright bundles its own patched Chromium/Firefox/WebKit builds rather than relying on your personal Chrome version, which prevents browser auto-updates from randomly breaking tests.

वर दिलेल्या कमांड्स चालवल्यावर Playwright तुम्हाला काही प्रश्न विचारतो — त्यात JavaScript आणि tests फोल्डर निवडा, आणि ब्राउझर इंस्टॉल होऊ द्या.

#### 3. Install Extra Framework Packages — _प्रोजेक्टसाठी लागणारे अतिरिक्त पॅकेजेस_

After Playwright initializes, install the same helper libraries used in your `package.json`:

```bash
# Runtime dependencies: .env loader + fake Indian data generator
npm install dotenv @faker-js/faker
# Dev dependencies: Allure reports + ESLint code checker
npm install -D allure-playwright eslint eslint-plugin-playwright
```

| Package             | Section in `package.json` | Exact Responsibility                                                                                        |
| ------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `dotenv`            | `dependencies`            | Reads URLs, passwords, `STATIC_OTP`, `DATE_BUTTON`, `LOOP_COUNT` from `.env` into `process.env`.            |
| `@faker-js/faker`   | `dependencies`            | Generates unique Indian student names, mobile numbers, emails (used in `dataGenerator.js`).                 |
| `allure-playwright` | `devDependencies`         | Writes structured Allure JSON test results & failure attachments to `reports/allure-results`.               |
| `eslint` + plugin   | `devDependencies`         | Catches undefined variables, unused imports, or accidental `test.only` before you waste time running tests. |

> **Tip:** **Dependencies vs DevDependencies:** Packages installed with `-D` (devDependencies) are developer/CI tooling (linters, reporters, test runner), while runtime helper libraries live under `dependencies`.

#### 4. Create the Core Project Folders — _मुख्य फोल्डर्स तयार करणे_

Inside your new project root, create clean separation-of-concerns folders:

```bash
mkdir config, data, fixtures, pages, reports, test-results, utils -Force
```

| Folder (A–Z) | Role (English & Marathi)                                                                 |
| ------------ | ---------------------------------------------------------------------------------------- |
| `config/`    | Reads `.env` (`env.js`) — — _पर्यावरण सेटिंग्ज_                                          |
| `data/`      | Upload files (`.pdf`, `.png`, `.xlsx`) — — _अपलोड करायच्या फाईल्स_                       |
| `fixtures/`  | Auto-login & logger setup (`baseFixture.js`) — — _टेस्ट आधीचा सेटअप_                     |
| `pages/`     | Page Object Model classes (`LoginPage`, `AdmissionPage`) — — _पेज लोकेटर्स आणि अॅक्शन्स_ |
| `reports/`   | HTML reports, screenshots, videos, logs (`reports/logs/`) — — _रिपोर्ट्स व लॉग्स_        |
| `tests/`     | All `.spec.js` test scripts (Playwright searches only here) — — _सर्व टेस्ट स्क्रिप्ट्स_ |
| `utils/`     | Wait helpers, Faker data, Logger, Cleanup, Reporters — — _मदतनीस साधने_                  |

> **Tip:** **Why strict folder separation matters:** Never place helper utilities or Page Objects inside `tests/` without filtering; otherwise Playwright may try to scan them during discovery, and tests become tangled.

#### 5A. `package.json` & 5C. `.gitignore` — _प्रोजेक्ट ओळख आणि सुरक्षा_

```json
{
  "name": "project-playwright",
  "version": "1.0.0",
  "type": "commonjs",
  "scripts": {
    "test:login": "playwright test tests/1_loginPage/login.spec.js",
    "test:login:headed": "playwright test tests/1_loginPage/login.spec.js --headed",
    "test:list": "playwright test --list",
    "lint:framework": "eslint config fixtures pages utils playwright.config.js",
    "validate": "npm run lint:framework && npm run test:list"
  },
  "devDependencies": {
    "@playwright/test": "^1.62.1",
    "allure-playwright": "^3.10.2",
    "eslint": "^10.14.0"
  },
  "dependencies": {
    "@faker-js/faker": "^10.3.0",
    "dotenv": "^17.4.2"
  }
}
```

- `"type": "commonjs"` → Tells Node that `.js` files default to `require()`/`module.exports`, matching `playwright.config.js` and `config/env.js`.
- `"scripts"` → Lets you type short commands like `npm run validate` (chaining ESLint + test discovery) instead of memorizing long flags.

##### 5C. `.gitignore` (Protect Secrets & Skip Heavy Generated Folders)

```ini
.env
node_modules/
test-results/
.auth/
reports/
allure-results/
```

**Why:** Never push `.env` (passwords/OTPs), `.auth/` (active session tokens), or `node_modules/` (thousands of library files recreated by `npm install`) to Git / Azure DevOps.

#### 5B. `playwright.config.js` — _Master Brain of Playwright_

```javascript
const {defineConfig} = require("@playwright/test");
const path = require("path");
const dotenv = require("dotenv");
const envConfig = require("./config/env");
dotenv.config({path: path.resolve(__dirname, ".env"), quiet: true});
const reportDir = path.resolve(__dirname, "reports");
module.exports = defineConfig({
  testDir: "./tests", // Where Playwright searches for tests
  testMatch: ["**/*.spec.js"], // Only files ending with .spec.js are treated as tests
  globalTeardown: "./utils/globalTeardown.js", // Runs once after ALL tests finish
  outputDir: path.join(reportDir, "failure"),
  fullyParallel: false,
  workers: 1, // Run 1 test at a time (safe for shared ERP login/data)
  timeout: 600_000, // 10 min max per test (needed for 40-loop admission)
  expect: {timeout: 6_000}, // Assertions wait up to 6 seconds
  use: {
    baseURL: envConfig.baseURL, // Base URL loaded from .env
    ignoreHTTPSErrors: true,
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
    trace: "on-first-retry",
    screenshot: "only-on-failure", // Auto screenshot when a test fails
    video: process.env.VIDEO_MODE || envConfig.videoMode || "retain-on-failure",
    viewport: null, // Uses full maximized browser window
    launchOptions: {
      slowMo: 1000, // 1s delay between actions so you can watch live
    },
  },
  projects: [
    {
      name: "chromium",
      use: {
        viewport: null,
        launchOptions: {
          args: ["--start-maximized", "--mute-audio"],
        },
      },
    },
  ],
});
```

##### How Playwright Timeouts Layer Together

| Setting             | Value              | What It Limits                                                                   |
| ------------------- | ------------------ | -------------------------------------------------------------------------------- |
| `timeout`           | `600_000` (10 min) | Maximum total duration of one entire `test(...)` (crucial for 40-student loops). |
| `navigationTimeout` | `20_000` (20 sec)  | Max wait for `page.goto()` or page redirects.                                    |
| `actionTimeout`     | `10_000` (10 sec)  | Max wait for a single `.click()` or `.fill()` to find an actionable element.     |
| `expect.timeout`    | `6_000` (6 sec)    | How long `await expect(locator).toBeVisible()` retries before failing.           |

##### मराठीत महत्त्वाचे मुद्दे:

- `testDir: './tests'` आणि `testMatch: ['**/*.spec.js']` मुळे Playwright फक्त `tests/` मधल्या `.spec.js` फाईल्स चालवतो.
- `workers: 1` मुळे एका वेळी एकच टेस्ट चालते (ERP सारख्या प्रोजेक्टमध्ये डेटा मिक्स होऊ नये म्हणून).
- `ignoreHTTPSErrors: true` मुळे staging/dev सर्व्हरवर SSL सर्टिफिकेट एरर येत नाही, आणि `viewport: null` + `--start-maximized` मुळे पूर्ण स्क्रीन उघडते.

#### 6. First Verification Test & Suggestions — _तपासणी आणि महत्त्वाच्या सूचना_

Run this command inside `Testsuite/` (it parses config and lists discovered tests without opening a browser):

```bash
npx playwright test --list
```

If Playwright prints your test list without setup errors, Step 1 is 100% complete!

##### My Suggestions for Step 1 — _माझ्या महत्त्वाच्या सूचना_

- **Always run commands from inside `Testsuite/` (`cd Testsuite`):** `playwright.config.js` and `path.resolve('data/...')` look relative to `Testsuite/`. Running from the parent folder causes `ENOENT` file-not-found errors.
- **Never commit `.env`:** Keep credentials (`DEV_EMAIL`, `DEV_PASSWORD`, `STATIC_OTP`) in `.env` and share a template `.env.example` without real passwords.
- **Keep `workers: 1` while learning & running StartToEnd flows:** ERP tests depend on sequential order (Program → Faculty → Courses → Admission).
- **Keep `SLOWMO=500` or `1000` while debugging, `SLOWMO=0` for fast CI runs.**

> **Tip:** **Next Step:** Move to **Step 2** to create `.env` and `config/env.js` so URLs, OTPs, dates, and loop counts are controlled from one place.

#### VS Code Explorer Highlight for This Step

```text
Testsuite/  # प्रोजेक्ट रूट
  config/  # env.js
  data/  # अपलोड फाईल्स (.pdf/.png)
  fixtures/  # baseFixture.js
  node_modules/  # dependencies
  pages/  # Page Objects
  reports/  # HTML, Allure, logs
  test-results/  # cleanup manifest
  tests/  <-- [THIS STEP]  # सर्व टेस्ट स्क्रिप्ट्स
  utils/  # WaitUtils, Logger, Faker
  .gitignore  # .env लपवा
  package.json  # पॅकेजेस आणि कमांड्स
  playwright.config.js  # Playwright चा मेंदू
```

---

### Step 2: Create .env and config/env.js

> **सेटिंग्ज आणि सिक्रेट्स फाईल तयार करणे**

#### Quick Notes (English & Marathi)

- **Always wrap # in quotes:** In .env, # starts a comment — wrap passwords like "Test@123#45" and DATE_BUTTON in quotes.
- **Shell vars win over .env:** dotenv does not overwrite variables already set in PowerShell ($env:LOOP_COUNT="1").
- **Test LOOP_COUNT=1 first:** Validate one iteration in 45 seconds before launching a 40-student batch.

#### 1. What to Do & Why It Is Required — _काय करायचे आणि का गरजेचे?_

**What to do:** Create 3 files inside `Testsuite/`:

- `.env` — stores raw values (`DEV_URL`, `DEV_EMAIL`, `DEV_PASSWORD`, `STATIC_OTP`, `DATE_BUTTON`, `LOOP_COUNT`).
- `config/env.js` — reads `.env`, validates numbers, picks `dev` or `qa`, and exports one clean config object.
- `config/config.js` — small compatibility wrapper so both `require()` and `import` work smoothly across all files.

##### Why It Is Required

**English:** Imagine you have 20 test files. Tomorrow if the server URL changes (`demo-dev` → `demo-dev2`), the OTP changes, the month changes (November → December), or you want `LOOP_COUNT=2` instead of `40` for quick testing — without `.env`, you would have to edit 20 files! With `.env`, you edit 1 line in 1 file, and the entire project updates automatically. Also, `.env` is ignored in `.gitignore` so passwords are never leaked to Git.

समजा तुमच्या प्रोजेक्टमध्ये २० टेस्ट फाइल्स आहेत. उद्या सर्व्हरची URL बदलली, पासवर्ड बदलला, महिना बदलल्यामुळे कॅलेंडर तारीख बदलली (DATE_BUTTON), किंवा तुम्हाला ४० ऐवजी फक्त २ वेळा लूप चालवायचा असेल (LOOP_COUNT=2), तर प्रत्येक फाईल उघडून बदल करावा लागणार नाही! फक्त .env मध्ये १ ओळ बदलली की संपूर्ण प्रोजेक्टमध्ये आपोआप अपडेट होते, आणि .gitignore मुळे पासवर्ड Git वर जात नाहीत.

#### 2. Where to Create These Files — _कुठे तयार करायचे?_

```text
Testsuite/
├── config/
│   ├── config.js         ← Compatibility wrapper for fixtures
│   └── env.js            ← Main config loader & validator
├── .env                  ← Root of Testsuite (same level as playwright.config.js)
└── playwright.config.js
```

##### Terminal command (from `Testsuite/`)

```bash
mkdir config -Force
New-Item -Path .env, config\env.js, config\config.js -ItemType File -Force
```

> **Tip:** **Why path.resolve(\_\_dirname, "../.env") matters:** By default, `dotenv.config()` looks in your current terminal folder. Passing `path.resolve(__dirname, "../.env")` guarantees `Testsuite/.env` is found even if someone triggers a script from a parent directory.

#### 3. Complete `.env` Code + Line-by-Line Explanation — _संपूर्ण .env कोड_

```ini
# ==============================================================================
# ENVIRONMENT CONFIGURATION FILE (.env)
# ==============================================================================
# 1. ACTIVE DEV ENVIRONMENT CREDENTIALS
DEV_URL=https://demo-erp.example.com/login
DEV_EMAIL=demo.admin@example.com
DEV_PASSWORD="DemoAdmin@123"
DEV_USERNAME=Demo Admin
# 2. STUDENT & FACULTY ACCOUNTS (Used by Service Request flows)
STUDENT_EMAIL=demo.student@example.com
STUDENT_PASSWORD="DemoStudent@123"
FACULTY_EMAIL=demo.faculty@example.com
FACULTY_PASSWORD="DemoFaculty@123"
# 3. TEST RUNTIME SETTINGS & GLOBAL SECRETS
# Static OTP bypass code for phone and email verification
STATIC_OTP=123456
# Calendar date button aria-label/name used across the entire project
DATE_BUTTON="Tuesday, December 1st,"
# Optional override only if Student Admission DOB opens to a different weekday/year:
# DOB_DATE_BUTTON="Thursday, December 1st,"
# How many students to create in loop admission specs (use 1 or 2 locally, 40 in full run)
LOOP_COUNT=40
# Delay in milliseconds between Playwright actions (1000 = 1 second slow motion)
SLOWMO=1000
# Video Recording Mode: 'on', 'retain-on-failure', or 'off'
VIDEO_MODE=on
# 4. CLEANUP SETTINGS
CLEANUP_OLD_REPORTS_DAYS=7
ENABLE_DB_CLEANUP=false
```

##### Line-by-Line Explanation:

- Lines starting with `#`: Comments (ignored by dotenv).
- **Quotes `"..."` around `DEV_PASSWORD` & `DATE_BUTTON`:** In `.env` files, `#` starts an inline comment, so if a password contains `#` (like `Test@123#45`) or spaces/commas (like `"Tuesday, December 1st,"`), always wrap it in quotes!
- `STATIC_OTP=123456`: Used whenever `AdmissionPage` or `FacultyPage` verifies phone/email OTP.
- `DOB_DATE_BUTTON` (commented optional): Falls back to `DATE_BUTTON` when omitted, so you only uncomment it if the Date of Birth picker differs.
- `LOOP_COUNT=40`: Controls `for (let i = 0; i < config.loopCount; i++)` in `final_generalUG_loopadmission.spec.js`.
- `ENABLE_DB_CLEANUP=false`: Keeps created admissions visible in the database after tests finish.

मराठीत: .env मध्ये # म्हणजे कमेंट. ज्या व्हॅल्यूमध्ये #, space किंवा स्वल्पविराम (,) असेल — जसे की पासवर्ड किंवा "Tuesday, December 1st," — ती व्हॅल्यू नेहमी डबल कोट्स "..." मध्ये लिहावी.

#### 4. Complete `config/env.js` Code + Validation Matrix

```javascript
const path = require("path");
// Load environment variables from Testsuite/.env into Node's process.env object
require("dotenv").config({
  path: path.resolve(__dirname, "../.env"),
  quiet: true,
});
// Determine target execution environment (defaults to 'dev' if TEST_ENV is unset)
const ENV = process.env.TEST_ENV || "dev";
function readInteger(value, fallback, name, minimum = 1) {
  if (value === undefined || value === "") return fallback;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < minimum) {
    throw new Error(
      `${name} must be an integer greater than or equal to ${minimum}; received "${value}".`,
    );
  }
  return parsed;
}
// Configuration dictionary holding environment-specific settings (dev and qa)
const config = {
  dev: {
    baseURL:
      process.env.DEV_URL || process.env.BASE_URL || "http://localhost:3000",
    email: process.env.DEV_EMAIL || "",
    password: process.env.DEV_PASSWORD || "",
    username: process.env.DEV_USERNAME || "",
  },
  qa: {
    baseURL:
      process.env.QA_URL ||
      process.env.DEV_URL ||
      process.env.BASE_URL ||
      "https://demo-erp.example.com/",
    email: process.env.QA_EMAIL || process.env.DEV_EMAIL || "",
    password: process.env.QA_PASSWORD || process.env.DEV_PASSWORD || "",
    username: process.env.QA_USERNAME || process.env.DEV_USERNAME || "",
  },
};
// Export consolidated configuration object
module.exports = {
  ...config[ENV],
  env: ENV,
  staticOtp: process.env.STATIC_OTP || "123456",
  dateButton:
    (process.env.DATE_BUTTON || "").trim() || "Tuesday, December 1st,",
  dobDateButton:
    (process.env.DOB_DATE_BUTTON || "").trim() ||
    (process.env.DATE_BUTTON || "").trim() ||
    "Tuesday, December 1st,",
  loopCount: readInteger(process.env.LOOP_COUNT, 40, "LOOP_COUNT"),
  studentEmail: process.env.STUDENT_EMAIL || "demo.student@example.com",
  studentPassword: process.env.STUDENT_PASSWORD || "DemoPass@123",
  facultyEmail: process.env.FACULTY_EMAIL || "demo.faculty@example.com",
  facultyPassword: process.env.FACULTY_PASSWORD || "DemoFaculty#123",
  slowMo: readInteger(process.env.SLOWMO, 0, "SLOWMO", 0),
  videoMode: process.env.VIDEO_MODE || "retain-on-failure",
  reportRetentionCount: parseInt(process.env.REPORT_RETENTION_COUNT || "5", 10),
  enableDbCleanup: process.env.ENABLE_DB_CLEANUP === "true",
};
```

##### How `env.js` Guards Against Bad Config

| Input in `.env` / Shell   | What `env.js` Does                                 | Why It Helps                                                                                     |
| ------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `LOOP_COUNT=abc` or `0`   | Throws Error immediately via `readInteger(..., 1)` | Fails fast in 0.1s instead of silently skipping the loop!                                        |
| `SLOWMO=0`                | Accepted (`minimum = 0`)                           | Allows full-speed CI runs with zero artificial delay.                                            |
| `ENABLE_DB_CLEANUP=false` | Compares `=== 'true'` → boolean `false`            | In JavaScript, string `"false"` is truthy — explicit comparison prevents accidental DB deletion! |
| `...config[ENV]`          | Spreads active `dev` or `qa` keys onto root        | Tests simply read `config.baseURL` instead of `config.dev.baseURL`.                              |

#### 5. `config/config.js`, Framework Wiring & Mistakes to Avoid

```javascript
const config = require("./env.js");
module.exports = config;
module.exports.default = config;
```

**Why this exists (CommonJS + ESM Bridge):** `playwright.config.js` uses CommonJS (`require('./config/env')`), while modern test specs and `baseFixture.js` use ES Modules (`import config from '../config/config.js'`). Adding `module.exports.default = config` guarantees both import styles receive the exact same config object.

##### How config Connects Across the Whole Framework

```text
[.env]
    │  (loaded by dotenv — overridden by PowerShell $env: if set)
    ▼
  [config/env.js] ──────────────────────┬──────────────────────────┬────────────────────────┐
    │                                   │                          │                        │
    ▼                                   ▼                          ▼                        ▼
[playwright.config.js]         [config/config.js]        [pages/admissionPage.js]   [final_generalUG_loopadmission.spec.js]
• envConfig.baseURL            • baseFixture.js           • config.staticOtp         • config.loopCount (40)
• envConfig.videoMode            (auto-login email/pass)  • config.dateButton
                                                          • config.dobDateButton
```

##### Practical Example & PowerShell Override

```text
# Temporary override in PowerShell for just 1 run (without editing .env!):
$env:LOOP_COUNT="1"; npx playwright test tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js --headed
```

> **Tip:** **Precedence Rule:** `dotenv` never overwrites an environment variable already defined in your terminal! Remember to run `Remove-Item Env:LOOP_COUNT` when done testing 1 loop so `.env` takes over again.

- **ESLint CommonJS rule:** `config/**/*.js` uses `sourceType: 'commonjs'` in `eslint.config.mjs`.

#### VS Code Explorer Highlight for This Step

```text
Testsuite/
  config/  <-- [THIS STEP]
    config.js  # CommonJS + ESM wrapper
    env.js  # dotenv + readInteger validator
  tests/  # Step 1
  .env  <-- [THIS STEP]  # raw credentials & settings
  playwright.config.js  # reads config/env.js
```

---

### Step 3: Create & Understand utils/ Helpers

> **मदतनीस फाइल्स तयार करणे**

![VS Code Explorer Testsuite Folder and All 14 Utils Structure](frontend/assets/images/vscode-explorer-structure.svg)

#### Quick Notes (English & Marathi)

- **Avoid raw waitForTimeout():** Use WaitUtils.smartClick or waitForElementVisible; ESLint warns on raw waitForTimeout in specs.
- **Use FAST_MODE=true:** WaitUtils.pause automatically shrinks pauses to 50ms during fast smoke runs.
- **Unique data every loop:** dataGenerator.js uses fakerEN_IN + Date.now() + PAN regex so 40 admissions never collide.

#### 1. What to Do & Why It Is Required — _काय करायचे आणि का गरजेचे?_

The `Testsuite/utils/` folder holds reusable helper modules arranged alphabetically in VS Code Explorer:

- `CustomHTMLReporter.js` — generates the custom HTML dashboard & collects failure screenshots/videos/traces.
- `dataGenerator.js` — generates unique Indian student & parent admission data on every loop run.
- `dateSelect.js` — builds the calendar date button locator using `DATE_BUTTON` from `.env`.
- `Logger.js` — prints colored logs to terminal and writes `reports/logs/execution.log` & `error.log`.
- `WaitUtils.js` — handles smart waits (`smartClick`, `smartFill`, `waitForPageLoad`, `pause`) safely.

##### Why It Is Required

- **Eliminates flakiness & duplication:** Raw `page.waitForTimeout(5000)` slows down tests, triggers ESLint warnings, and crashes if a tab closes mid-wait.
- **Guarantees unique database records:** Hardcoded emails/mobiles fail on the 2nd admission with _"Already exists!"_ errors. `dataGenerator.js` guarantees uniqueness across all 40 loops.

थेट `waitForTimeout()` वापरल्याने टेस्ट स्लो होते. `WaitUtils` बटण दिसण्याची योग्य वाट पाहतो, आणि `dataGenerator.js` ४० वेळा अ‍ॅडमिशन करताना प्रत्येक वेळी नवीन नाव, मोबाईल, ईमेल व DTE नंबर तयार करतो.

```bash
mkdir utils -Force
New-Item -Path utils\CustomHTMLReporter.js, utils\dataGenerator.js, utils\dateSelect.js, utils\Logger.js, utils\WaitUtils.js -ItemType File -Force
```

#### 2. `utils/CustomHTMLReporter.js` — 5 Lifecycle Methods — _कस्टम HTML रिपोर्ट तयार करणे_

Playwright calls these **5 reporter lifecycle methods** automatically while your test suite executes:

```javascript
// Testsuite/utils/CustomHTMLReporter.js (Core Lifecycle Methods)
const fs = require("fs");
const path = require("path");

class CustomHTMLReporter {
  constructor(options = {}) {
    this.options = options;
    this.testResults = [];
    this.startTime = new Date();
    this.suiteStats = {total: 0, passed: 0, failed: 0, skipped: 0, flaky: 0};
    this.testStepsMap = new Map();
    this.testCounter = 0;
    this.outputDir = path.resolve(__dirname, "..", "reports", "custom");
    this.runId = "";
  }

  // 1. Runs ONCE before all tests start — creates folders & prints banner
  onBegin(config, suite) {
    this.startTime = new Date();
    const now = this.startTime;
    this.runId = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}_${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
    ["", "screenshots", "videos", "traces"].forEach((sub) => {
      const dir = sub ? path.join(this.outputDir, sub) : this.outputDir;
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, {recursive: true});
    });
    console.log(
      `Started: ${this.startTime.toLocaleString()} | Total Tests: ${suite.allTests().length}`,
    );
  }

  // 2. Runs when EACH test starts
  onTestBegin(test) {
    this.testCounter++;
    this.testStepsMap.set(test.id, []);
    console.log(
      `[REPORT] ▶ RUNNING: ${test.title} (${path.basename(test.location.file)}:${test.location.line})`,
    );
  }

  // 3. Collects step/hook timings
  onStepEnd(test, result, step) {
    if (step.category === "test.step" || step.category === "hook") {
      const steps = this.testStepsMap.get(test.id) || [];
      steps.push({
        title: step.title,
        category: step.category,
        duration: step.duration || 0,
        status: step.error ? "failed" : "passed",
        startTime: step.startTime
          ? new Date(step.startTime).toLocaleTimeString()
          : "",
        error: step.error ? step.error.message || String(step.error) : null,
      });
      this.testStepsMap.set(test.id, steps);
    }
  }

  // 4. Runs when EACH test finishes — updates counts + copies screenshots/videos/traces
  onTestEnd(test, result) {
    this.suiteStats.total++;
    let status = "passed";
    if (result.status === "passed") {
      this.suiteStats.passed++;
      status = "passed";
    } else if (result.status === "failed" || result.status === "timedOut") {
      this.suiteStats.failed++;
      status = result.status === "timedOut" ? "timedOut" : "failed";
    } else {
      this.suiteStats.skipped++;
      status = "skipped";
    }

    const screenshots = [];
    let videoRelativePath = null;
    let traceRelativePath = null;

    // Copies attachments into reports/custom/screenshots, videos, traces
    if (result.attachments && Array.isArray(result.attachments)) {
      result.attachments.forEach((att, index) => {
        if (att.contentType && att.contentType.startsWith("image/")) {
          const fileName = `screenshot_${this.testCounter}_${index + 1}.png`;
          const destPath = path.join(this.outputDir, "screenshots", fileName);
          if (att.path && fs.existsSync(att.path)) {
            fs.copyFileSync(att.path, destPath);
            screenshots.push({
              name: att.name || `Screenshot ${screenshots.length + 1}`,
              path: `screenshots/${fileName}`,
            });
          } else if (att.body) {
            fs.writeFileSync(destPath, att.body);
            screenshots.push({
              name: att.name || `Screenshot ${screenshots.length + 1}`,
              path: `screenshots/${fileName}`,
            });
          }
        } else if (
          att.contentType === "video/webm" ||
          (att.path && att.path.endsWith(".webm"))
        ) {
          const fileName = `video_${this.testCounter}.webm`;
          const destPath = path.join(this.outputDir, "videos", fileName);
          if (att.path && fs.existsSync(att.path)) {
            fs.copyFileSync(att.path, destPath);
            videoRelativePath = `videos/${fileName}`;
          }
        } else if (
          att.name === "trace" ||
          (att.path && att.path.endsWith(".zip"))
        ) {
          const fileName = `trace_${this.testCounter}.zip`;
          const destPath = path.join(this.outputDir, "traces", fileName);
          if (att.path && fs.existsSync(att.path)) {
            fs.copyFileSync(att.path, destPath);
            traceRelativePath = `traces/${fileName}`;
          }
        }
      });
    }

    this.testResults.push({
      id: `test-${this.testCounter}`,
      title: test.title,
      file: path
        .relative(process.cwd(), test.location.file)
        .replace(/\\/g, "/"),
      line: test.location.line,
      duration: result.duration,
      status,
      error: result.error ? result.error.message || String(result.error) : null,
      errorStack: result.error ? result.error.stack || "" : null,
      steps: this.testStepsMap.get(test.id) || [],
      screenshots,
      video: videoRelativePath,
      trace: traceRelativePath,
    });
  }

  // 5. Runs ONCE at the end — generates HTML dashboard in reports/custom/
  onEnd(result) {
    const endTime = new Date();
    const durationMs = endTime.getTime() - this.startTime.getTime();
    const passRate =
      this.suiteStats.total > 0
        ? ((this.suiteStats.passed / this.suiteStats.total) * 100).toFixed(1)
        : "0.0";
    const htmlContent = this.generateHtml({
      stats: this.suiteStats,
      passRate,
      duration: this.formatDuration(durationMs),
      startTime: this.startTime.toLocaleString(),
      endTime: endTime.toLocaleString(),
      tests: this.testResults,
      env: process.env.TEST_ENV || "dev",
      runId: this.runId,
    });
    if (!fs.existsSync(this.outputDir))
      fs.mkdirSync(this.outputDir, {recursive: true});
    fs.writeFileSync(
      path.join(this.outputDir, "index.html"),
      htmlContent,
      "utf8",
    );
    fs.writeFileSync(
      path.join(this.outputDir, `report_${this.runId}.html`),
      htmlContent,
      "utf8",
    );
  }
}

module.exports = CustomHTMLReporter;
```

मराठीत: `CustomHTMLReporter.js` मधील `onBegin` सुरुवातीला फोल्डर बनवते, `onTestEnd` प्रत्येक टेस्टचे निकाल + स्क्रीनशॉट्स + व्हिडिओ गोळा करते, आणि शेवटी `onEnd` मधून `reports/custom/index.html` डॅशबोर्ड तयार होतो.

#### 3. `utils/dataGenerator.js` — _युनिक विद्यार्थी डेटा_

```javascript
// Testsuite/utils/dataGenerator.js
import {fakerEN_IN as faker} from "@faker-js/faker";

export function generateAdmissionData() {
  const firstName = faker.person.firstName();
  const middleName = faker.person.middleName();
  const lastName = faker.person.lastName();

  // Primary mobile starts with '9', Father's mobile starts with '8'
  const mobile = "9" + Math.floor(100000000 + Math.random() * 900000000);
  const fathermobile = "8" + Math.floor(100000000 + Math.random() * 900000000);

  // Guaranteed unique email using timestamp + 4 random digits
  const uniqueId = `${Date.now()}${faker.string.numeric(4)}`;
  const email = `${firstName}${uniqueId}@example.com`;
  const fatherEmail = `${firstName}${uniqueId}@example.com`;
  const grNumber = faker.number.int({min: 1000, max: 99999});

  const address = faker.location.streetAddress();
  const twelveDigitNumber = faker.string.numeric(12);
  const panNumber = `ABCDE${faker.string.numeric(4)}${faker.string.alpha(1).toUpperCase()}`;
  const dteNumber = `DTE${new Date().getFullYear()}${faker.string.numeric(6)}`;

  return {
    firstName,
    middleName,
    lastName,
    mobile,
    fathermobile,
    email,
    fatherEmail,
    password: process.env.STUDENT_PASSWORD || "DemoPass@123",
    address,
    twelveDigitNumber,
    panNumber,
    grNumber,
    dteNumber,
    motherFirstName: faker.person.firstName("female"),
    fatherFirstName: faker.person.firstName("male"),
    fatherMiddleName: faker.person.firstName("male"),
    placeOfBirth: faker.location.city(),
    homeUniversity: "Pune",
    stateMeritNo: String(faker.number.int({min: 1000, max: 9999})),
    schoolName10th: `${faker.location.city()} Public School`,
    schoolName12th: `${faker.location.city()} Higher Secondary School`,
    examSeatNo10th: "SSC" + faker.string.numeric(6),
    examSeatNo12th: "HSC" + faker.string.numeric(6),
    transactionId: "TXN" + faker.string.alphanumeric(12).toUpperCase(),
  };
}
```

##### Indian Validation Patterns Built Into Every Student

- `mobile` / `fathermobile`: 10 digits starting with `9` or `8` so Indian phone regex validators always accept them.
- `uniqueId = Date.now() + 4 digits`: Millisecond timestamp guarantees zero duplicate email collisions even across 40 loops or multiple days.
- `panNumber`: Strictly follows India's 10-char PAN rule (5 uppercase letters + 4 digits + 1 uppercase letter, e.g. `ABCDE4821K`), while `twelveDigitNumber` generates a valid 12-digit Aadhaar-length number.

#### 4. `utils/dateSelect.js` — _कॅलेंडर तारीख हेल्पर_

```javascript
// Testsuite/utils/dateSelect.js
import {expect} from "@playwright/test";
import config from "../config/env.js";

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function getDateButtonLocator(
  page,
  dateButtonName = config.dateButton,
  {allowAnyWeekday = false} = {},
) {
  const exactBtn = page.getByRole("button", {name: dateButtonName});
  if (!allowAnyWeekday || typeof dateButtonName !== "string") return exactBtn;

  const monthDayMatch = dateButtonName.match(/,\s*(.+)$/);
  if (!monthDayMatch) return exactBtn;

  const monthDayPattern = new RegExp(
    `,\\s*${escapeRegExp(monthDayMatch[1])}`,
    "i",
  );
  return exactBtn.or(page.getByRole("button", {name: monthDayPattern})).first();
}
```

> **Tip:** **Why allowAnyWeekday exists:** React DayPicker buttons use aria-labels like `"Tuesday, December 1st,"`. When a Date of Birth calendar opens to a past birth year (where Dec 1st was a Thursday, not Tuesday), `monthDayMatch` strips the weekday and matches `/, December 1st,/i` automatically!

#### 5. `utils/Logger.js` — _टर्मिनल आणि फाईल लॉगिंग_

```javascript
// Testsuite/utils/Logger.js
import fs from "fs";
import path from "path";

export const LogLevel = {DEBUG: 0, INFO: 1, WARN: 2, ERROR: 3};

const Colors = {
  Reset: "\x1b[0m",
  Bright: "\x1b[1m",
  Gray: "\x1b[90m",
  Red: "\x1b[31m",
  Green: "\x1b[32m",
  Yellow: "\x1b[33m",
  Cyan: "\x1b[36m",
  Magenta: "\x1b[35m",
};

class Logger {
  constructor() {
    this.logsDir = path.resolve(__dirname, "..", "reports", "logs");
    this.executionLogFile = path.join(this.logsDir, "execution.log");
    this.errorLogFile = path.join(this.logsDir, "error.log");
    this.currentLevel = this._getLogLevelFromEnv();
    this._ensureLogsDirectory();
  }
  _getLogLevelFromEnv() {
    const envLevel = (process.env.LOG_LEVEL || "INFO").toUpperCase();
    return LogLevel[envLevel] !== undefined
      ? LogLevel[envLevel]
      : LogLevel.INFO;
  }
  _ensureLogsDirectory() {
    try {
      if (!fs.existsSync(this.logsDir))
        fs.mkdirSync(this.logsDir, {recursive: true});
    } catch (err) {
      console.error("Failed to create logs directory:", err);
    }
  }
  _getTimestamp() {
    return new Date().toISOString().replace("T", " ").replace("Z", "");
  }
  log(
    levelName,
    levelValue,
    message,
    tag = "",
    color = Colors.Reset,
    badge = "",
  ) {
    if (levelValue < this.currentLevel) return;
    const timestamp = this._getTimestamp();
    const tagStr = tag ? ` [${tag}]` : "";
    console.log(
      `${Colors.Gray}[${timestamp}]${Colors.Reset} ${badge} ${color}${Colors.Bright}[${levelName}]${Colors.Reset}${tagStr} ${message}`,
    );
    const fileEntry = `[${timestamp}] [${levelName}]${tagStr} ${message}\n`;
    this._ensureLogsDirectory();
    fs.appendFileSync(this.executionLogFile, fileEntry, "utf8");
    if (levelValue >= LogLevel.ERROR)
      fs.appendFileSync(this.errorLogFile, fileEntry, "utf8");
  }
  info(message, tag = "") {
    this.log("INFO", LogLevel.INFO, message, tag, Colors.Cyan, "ℹ️");
  }
  success(message, tag = "") {
    this.log("SUCCESS", LogLevel.INFO, message, tag, Colors.Green, "✅");
  }
  step(message, tag = "") {
    this.log("STEP", LogLevel.INFO, message, tag, Colors.Magenta, "⌛");
  }
  warn(message, tag = "") {
    this.log("WARN", LogLevel.WARN, message, tag, Colors.Yellow, "⚠️");
  }
  error(message, err = null, tag = "") {
    const details = err ? `\n${err.stack || err.message || String(err)}` : "";
    this.log(
      "ERROR",
      LogLevel.ERROR,
      `${message}${details}`,
      tag,
      Colors.Red,
      "❌",
    );
  }
  async attachLogToTest(testInfo, name = "execution-log") {
    if (!testInfo) return;
    if (fs.existsSync(this.executionLogFile)) {
      await testInfo.attach(name, {
        path: this.executionLogFile,
        contentType: "text/plain",
      });
    }
  }
}

export const logger = new Logger();
export default logger;
export {Logger};
```

- **Log-level gate (`LogLevel`):** Set `$env:LOG_LEVEL="ERROR"` to silence noisy INFO logs, or keep `INFO` (default) for full step auditing.
- **Dual file streams:** Every log goes to `execution.log`, while failures also copy into `error.log` so you can spot broken runs instantly without scrolling through 1,000 lines.
- **Singleton export:** `export const logger = new Logger()` ensures every Page Object, Fixture, and Spec writes cleanly to the same log file.

#### 6. `utils/WaitUtils.js` & Framework Flow — _स्मार्ट वेट्स आणि जोडणी_

```javascript
// Testsuite/utils/WaitUtils.js
import {expect} from "@playwright/test";
import {logger} from "./Logger.js";

export class WaitUtils {
  static async pause(page, ms = 500) {
    try {
      if (page.isClosed()) return;
      if (process.env.FAST_MODE === "true") {
        await page.waitForTimeout(Math.min(ms, 50));
        return;
      }
      await page.waitForTimeout(ms);
    } catch (e) {
      if (
        e.message &&
        (e.message.includes("closed") || e.message.includes("Target"))
      )
        return;
      throw e;
    }
  }

  static async waitForElementVisible(locator, timeout = 10000) {
    logger.step("Waiting for element to be visible...", "WaitUtils");
    await locator.first().waitFor({state: "visible", timeout});
  }

  static async waitForPageLoad(page, timeout = 10000) {
    logger.step("Waiting for page DOM ready...", "WaitUtils");
    await page
      .waitForLoadState("domcontentloaded", {timeout: Math.min(timeout, 6000)})
      .catch(() => {});
    // Fast-fail cap of 2000ms prevents hanging on background analytics/sockets
    await page
      .waitForLoadState("networkidle", {timeout: Math.min(timeout, 2000)})
      .catch(() => {});
  }

  static async smartClick(locator, options = {}) {
    const target = locator.first();
    await target.waitFor({state: "visible", timeout: options.timeout || 8000});
    await target.scrollIntoViewIfNeeded().catch(() => {});
    await target.click(options);
  }

  static async smartFill(locator, text, options = {}) {
    const target = locator.first();
    await target.waitFor({state: "visible", timeout: options.timeout || 8000});
    await target.fill(text, options);
  }
}
```

##### How `utils/` Connects to the Whole Framework

```text
[config/env.js] (.env settings)
                       │
                       ▼
[utils/Logger.js] ◀── [utils/WaitUtils.js] ──▶ [pages/BasePage.js] → [pages/loginPage.js]
        │                                              │
        ▼                                              ▼
[fixtures/baseFixture.js]                     [pages/admissionPage.js] ◀── [utils/dateSelect.js]
                                                       ▲
                                                       │ passes data
[utils/dataGenerator.js] ──────────────────▶ [final_generalUG_loopadmission.spec.js]
```

- **`networkidle` capped at `2000ms`:** Stops Playwright from hanging on background React analytics/WebSocket connections.
- **`FAST_MODE="true"`:** Shrinks pauses to `50ms` when running quick smoke tests.

#### 7. Complete Guide to All 14 Files in `utils/` — _VS Code प्रमाणे सर्व १४ फाइल्स_

Every utility helper in `Testsuite/utils/` listed in exact VS Code Explorer alphabetical order:

| File (VS Code Order)        | Primary Role & Key Export(s)                                                      |
| --------------------------- | --------------------------------------------------------------------------------- |
| `authNavigation.js`         | Direct login + `/erp-master` opener (`loginAndOpenErpMaster`).                    |
| `CleanupManager.js`         | Tracks created admissions (`register`), purges old reports (`purgeStaleReports`). |
| `courseStartToEndRunner.js` | Shared course creation loop (`runCoursesStartToEnd`) used across departments.     |
| `CustomHTMLReporter.js`     | Builds `reports/custom/index.html` & timestamped history reports.                 |
| `dataGenerator.js`          | Generates unique student/parent data via Faker (`generateAdmissionData`).         |
| `dateSelect.js`             | Reads `DATE_BUTTON` from `.env` (`getDateButtonLocator`).                         |
| `globalTeardown.js`         | Runs once after all tests finish to trigger cleanup.                              |
| `Logger.js`                 | Writes `reports/logs/execution.log` & `error.log`.                                |
| `networkInterceptor.js`     | Captures `fetch`/`xhr` API traffic when enabled.                                  |
| `tagUtils.js`               | Defines `@bvt`, `@sanity`, `@regression`, `@smoke`, `@e2e`.                       |
| `testUtils.js`              | Viewport helpers, `captureScreenshot`, `waitOnFailure`.                           |
| `VerificationUtils.js`      | Soft `expect.soft` assertions (table row, toast, URL).                            |
| `vpnHelper.js`              | Launches Chromium with `../demo-vpn-extension` (`launchBrowserWithVPN`).          |
| `WaitUtils.js`              | Smart waits (`smartClick`, `smartFill`, `pause`, `waitForPageLoad`).              |

#### VS Code Explorer Highlight for This Step

```text
utils/
  authNavigation.js  # direct login + /erp-master
  CleanupManager.js  # register + purgeStaleReports
  courseStartToEndRunner.js  # shared course loop runner
  CustomHTMLReporter.js  # 5 hooks -> reports/custom/
  dataGenerator.js  <-- [THIS STEP]  # unique Indian Faker data
  dateSelect.js  # DATE_BUTTON locator helper
  globalTeardown.js  # runs once after all tests
  Logger.js  # execution.log & error.log
  networkInterceptor.js  # fetch/xhr API monitor
  tagUtils.js  # @bvt, @sanity, @smoke, @e2e
  testUtils.js  # screenshots & waitOnFailure
  VerificationUtils.js  # soft expect.soft checks
  vpnHelper.js  # Chromium VPN launcher
  WaitUtils.js  # smartClick, smartFill, FAST_MODE
```

---

### Step 4: Create fixtures/baseFixture.js

> **ऑटो-लॉगिन आणि टेस्ट सेटअप तयार करणे**

![Playwright Fixture Lifecycle Flow (loggedInPage and await use)](frontend/assets/images/fixture-lifecycle-flow.svg)

#### Quick Notes (English & Marathi)

- **Pick the right test import:** Use baseFixture.js + { loggedInPage } for ERP flows; use { page } when testing Login itself.
- **Delete .auth/session.json:** When switching DEV_EMAIL or DEV_URL in .env, remove cached session.json (2h TTL).
- **Never commit .auth/:** .auth/ holds active cookies & localStorage JWT tokens and stays in .gitignore.

#### 1. What to Do & Why It Is Required — _काय करायचे आणि का गरजेचे?_

Create `Testsuite/fixtures/baseFixture.js` using `test.extend(...)` to define 4 custom fixtures:

1. `autoWaitOnFailure` — optional debug pause if a test fails (`WAIT_ON_FAILURE=true`).
2. `logger` — logs start/pass/fail + attaches `execution.log` to the report.
3. `page` — enhances the normal browser page with network logging & viewport info.
4. `loggedInPage` — gives your test an **already logged-in** browser page (reusing `.auth/session.json` if < 2 hours old, or logging in via `LoginPage`).

> **Tip:** **Why Fixtures Beat beforeEach:** Playwright fixtures use **on-demand dependency injection**: `loggedInPage` only logs in when a test explicitly requests `{ loggedInPage }`, whereas `beforeEach` runs even on tests that don't need login. Plus, fixtures cleanly encapsulate both setup and teardown in one block.

समजा तुमच्याकडे ५० टेस्ट फाइल्स आहेत. प्रत्येक टेस्टच्या सुरुवातीला लॉगिन कोड पुन्हा लिहायची गरज नाही! `baseFixture.js` मुळे टेस्ट सुरू होण्याआधीच लॉगिन आपोआप होते आणि सेशन `.auth/session.json` मध्ये २ तासांसाठी सेव्ह राहते.

```bash
mkdir fixtures -Force
New-Item -Path fixtures\baseFixture.js -ItemType File -Force
```

#### 2. Complete `fixtures/baseFixture.js` Code

```javascript
import fs from "fs";
import path from "path";
import {test as base, expect} from "@playwright/test";
import {LoginPage} from "../pages/loginPage.js";
import config from "../config/config.js";
import {attachNetworkInterceptor} from "../utils/networkInterceptor.js";
import {logger} from "../utils/Logger.js";
import {
  getViewport,
  getLayoutInfo,
  logViewportInfo,
  VIEWPORT_PRESETS,
  setViewportPreset,
  autoDetectAndSelectLayout,
  selectByLayout,
  waitOnFailure,
} from "../utils/testUtils.js";

export const test = base.extend({
  // 1. Automatic fixture: only pauses on failure if WAIT_ON_FAILURE=true
  autoWaitOnFailure: [
    async ({}, use, testInfo) => {
      await use(); // <-- Test runs here
      if (
        testInfo.status !== testInfo.expectedStatus &&
        (process.env.WAIT_ON_FAILURE === "true" ||
          process.env.WAIT_ON_FAILURE_MS)
      ) {
        await waitOnFailure(testInfo, 15000);
      }
    },
    {auto: true},
  ],

  // 2. Logger fixture: logs start before test, pass/fail + log attachment after test
  logger: async ({}, use, testInfo) => {
    logger.info(`🧪 TEST START: ${testInfo.title}`, "TestRunner");
    const startTime = Date.now();
    await use(logger);
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    if (testInfo.status === "passed") {
      logger.success(
        `✅ TEST PASSED: ${testInfo.title} (${duration}s)`,
        "TestRunner",
      );
    } else {
      logger.error(
        `❌ TEST FAILED: ${testInfo.title} (${duration}s)`,
        testInfo.error,
        "TestRunner",
      );
    }
    await logger.attachLogToTest(testInfo);
  },

  // 3. Enhanced 'page' fixture (when a test uses { page } without auto-login)
  page: async ({page, logger}, use) => {
    await attachNetworkInterceptor(page);
    await logViewportInfo(page, logger);
    await use(page);
  },

  // 4. 'loggedInPage' fixture (reuses cached session OR performs fresh LoginPage login)
  loggedInPage: async ({page, context, logger}, use) => {
    await attachNetworkInterceptor(page);
    await logViewportInfo(page, logger);

    const authFile = path.resolve(process.cwd(), ".auth", "session.json");
    let sessionValid = false;

    // A. Try reusing saved session if younger than 2 hours
    if (fs.existsSync(authFile)) {
      try {
        const stats = fs.statSync(authFile);
        if (Date.now() - stats.mtimeMs < 2 * 60 * 60 * 1000) {
          const authData = JSON.parse(fs.readFileSync(authFile, "utf8"));
          if (authData.cookies?.length) {
            await context.addCookies(authData.cookies);
            sessionValid = true;
          }
          if (authData.origins?.length) {
            for (const origin of authData.origins) {
              if (origin.localStorage?.length) {
                await context.addInitScript(
                  ({items}) => {
                    try {
                      for (const item of items)
                        window.localStorage.setItem(item.name, item.value);
                    } catch (error) {
                      void error;
                    }
                  },
                  {originUrl: origin.origin, items: origin.localStorage},
                );
                sessionValid = true;
              }
            }
          }
        }
      } catch (error) {
        void error;
        sessionValid = false;
      }
    }

    // B. Verify restored session did not redirect back to /login
    if (sessionValid) {
      logger.info(
        "⚡ Reusing cached session authentication state...",
        "AuthFixture",
      );
      await page.goto(config.baseURL || "/", {waitUntil: "domcontentloaded"});
      if (page.url().includes("/login")) sessionValid = false;
      else
        logger.success(
          "✅ Restored session successfully without UI login overhead.",
          "AuthFixture",
        );
    }

    // C. Fallback: Fresh UI login via LoginPage & save .auth/session.json
    if (!sessionValid) {
      const loginPage = new LoginPage(page);
      logger.info(
        "🔐 Performing automated login for loggedInPage fixture...",
        "AuthFixture",
      );
      if (!page.url().includes("/login")) {
        await page.goto(config.baseURL || "/", {waitUntil: "domcontentloaded"});
      }
      const isAlreadyLoggedIn =
        !page.url().includes("/login") &&
        !(await loginPage.emailInput
          .isVisible({timeout: 2000})
          .catch(() => false));
      if (!isAlreadyLoggedIn) {
        await loginPage.login(config.email || "", config.password || "");
      }
      logger.success("✅ Logged in successfully.", "AuthFixture");
      try {
        const authDir = path.dirname(authFile);
        if (!fs.existsSync(authDir)) fs.mkdirSync(authDir, {recursive: true});
        await context.storageState({path: authFile});
      } catch (error) {
        logger.warn(
          `Could not persist authentication state: ${error.message}`,
          "AuthFixture",
        );
      }
    }

    await use(page);
  },
});

export {
  expect,
  logger,
  getViewport,
  getLayoutInfo,
  logViewportInfo,
  VIEWPORT_PRESETS,
  setViewportPreset,
  autoDetectAndSelectLayout,
  selectByLayout,
  waitOnFailure,
};
```

#### 3. Exact Execution Order & Cookies vs `localStorage` — _अंतर्गत कार्यपद्धती_

Think of `await use(...)` like a **sandwich** around your test. Here is the exact chronological order when a test runs with `async ({ loggedInPage })`:

| Phase    | Fixture Active      | What Happens                                                                                                           |
| -------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| 1 (Pre)  | `autoWaitOnFailure` | Starts automatically (`{ auto: true }`) and waits at `await use()`.                                                    |
| 2 (Pre)  | `logger`            | Captures `startTime` and writes `🧪 TEST START` to terminal + `execution.log`.                                         |
| 3 (Pre)  | `loggedInPage`      | Attaches network interceptor, restores `.auth/session.json` (< 2h) OR runs `LoginPage.login()` & saves `storageState`. |
| 4 (Run)  | **Your `.spec.js`** | Playwright executes your test body inside `await use(page)`.                                                           |
| 5 (Post) | `logger`            | Logs duration + `PASSED`/`FAILED`, attaches `execution.log` to report.                                                 |
| 6 (Post) | `autoWaitOnFailure` | If failed AND `WAIT_ON_FAILURE=true`, pauses 15s so you can inspect the browser DOM.                                   |

> **Tip:** **Cookies vs localStorage (Crucial for React Apps!):** Many modern React apps store JWT auth tokens in `window.localStorage`, not just cookies. Restoring only cookies would still redirect you to `/login` — that is why `baseFixture.js` injects `origin.localStorage` via `context.addInitScript()` before the page renders!

#### 4. How It Connects, Admission Example & Mistakes to Avoid

```text
[config/config.js] ──(URL, email, password)──▶ [fixtures/baseFixture.js] ──▶ [pages/loginPage.js]
                                                       │       │                    │
       ┌───────────────────────────────────────────────┘       │                    ▼
       ▼                                                       ▼             [.auth/session.json]
[utils/Logger.js]                                      [utils/testUtils.js]  (saved for 2h reuse)
(execution.log attached)                               (viewport & waitOnFailure)
       │
       ▼
[final_generalUG_loopadmission.spec.js] receives { loggedInPage } ready to use!
```

##### Practical Admission Spec Usage

```javascript
import {test, expect} from "../../../../fixtures/baseFixture.js";

test("Run Admission Application creation loop...", async ({loggedInPage}) => {
  const admissionPage = new AdmissionPage(loggedInPage);
  await admissionPage.navigateToAdmissionForm();
});
```

##### Suggestions & Common Mistakes

- **Need auto-login?** Import from `baseFixture.js` and ask for `{ loggedInPage }`. **Testing login errors?** Use `{ page }` from `@playwright/test`.
- **Changed `DEV_EMAIL` or `DEV_URL` in `.env`?** Delete `Testsuite/.auth/session.json`! Otherwise Playwright reuses the old user's session for up to 2 hours.
- Never commit `.auth/` to Git (it contains live authentication tokens).

#### VS Code Explorer Highlight for This Step

```text
.auth/  # gitignored auth cache
  session.json  # cached cookies + localStorage (2h)
fixtures/
  baseFixture.js  # auto-login + logger + viewport
tests/  # uses { loggedInPage }
```

---

### Step 5: Page Object Model (pages/)

> **पेज ऑब्जेक्ट मॉडेल तयार करणे**

#### Quick Notes (English & Marathi)

- **Locator priority:** Prefer getByRole("button", { name }) or getByRole("textbox", { name }) over brittle XPaths.
- **No test() inside pages/:** Page classes receive page in constructor(page); keep test() strictly inside tests/\*_/_.spec.js.
- **Instantiate once before loop:** Create new AdmissionPage(loggedInPage) once before the for loop, not inside each iteration.

#### 1. What to Do & Why It Is Required — _काय करायचे आणि का गरजेचे?_

Create one JavaScript **class** per screen/module inside `Testsuite/pages/`:

- `BasePage.js` — parent class holding common actions (`click`, `fill`, `waitForVisible`).
- `loginPage.js` — handles Login screen, error messages, and expanding the sidebar (`extends BasePage`).
- `admissionPage.js` — holds all locators and methods for Steps 1–10 of Admission (`fillStep1BasicDetails`, `enterAndVerifyOtp`, `uploadAllDocuments`, `submitApplication`).

| Without POM (Fragile)                                    | With POM (Maintainable)                                                    |
| -------------------------------------------------------- | -------------------------------------------------------------------------- |
| Raw CSS/XPath duplicated across 10 department test files | Selector defined **once** inside `AdmissionPage` constructor               |
| Hard to understand what a test does                      | Spec reads like English: `fillStep1BasicDetails()` → `submitApplication()` |

टेस्ट फाइलमध्ये फक्त काम काय करायचे ते लिहिले जाते, आणि कोणते बटण/टेक्स्टबॉक्स कुठे आहे हे `pages/` मध्ये असते. उद्या वेबसाइटवर एखाद्या बटणाचे नाव बदलले, तर फक्त `admissionPage.js` मधील १ ओळ बदलली की सर्व विभागांच्या टेस्ट चालतात!

```text
Testsuite/
└── pages/
    ├── BasePage.js        ← Parent class (reusable click/fill/wait methods)
    ├── loginPage.js       ← Login page POM (extends BasePage)
    └── admissionPage.js   ← Master Admission POM (Steps 1–10 + Uploads + Submit)
```

#### 2. `pages/BasePage.js` — _मूळ पॅरेंट क्लास_

```javascript
import {expect} from "@playwright/test";
import {WaitUtils} from "../utils/WaitUtils.js";

export class BasePage {
  constructor(page) {
    if (!page) throw new Error("A Playwright page instance is required.");
    this.page = page;
  }

  async waitForVisible(locator, timeout = 10_000) {
    await expect(locator).toBeVisible({timeout});
  }

  async click(locator, options = {}) {
    await WaitUtils.smartClick(locator, options);
  }

  async fill(locator, value, options = {}) {
    await WaitUtils.smartFill(locator, value, options);
  }

  async waitForPageReady() {
    await this.page.waitForLoadState("domcontentloaded");
  }

  async pause(milliseconds = 300) {
    await WaitUtils.pause(this.page, milliseconds);
  }
}
```

- **Defensive guard:** `if (!page) throw ...` catches mistakes early if someone forgets to pass `loggedInPage` into `new LoginPage()`.
- **Inheritance:** Subclasses write `extends BasePage` and call `super(page)` so they automatically get `this.click()`, `this.fill()`, and `this.waitForVisible()` backed by `WaitUtils`.

#### 3. `pages/loginPage.js` — _लॉगिन आणि साइडबार_

```javascript
import {WaitUtils} from "../utils/WaitUtils.js";
import {BasePage} from "./BasePage.js";

export class LoginPage extends BasePage {
  constructor(page) {
    super(page); // Calls BasePage constructor and sets this.page

    this.emailInput = page
      .locator(
        'input[type="email"], input[name*="email" i], input[placeholder*="email" i]',
      )
      .first();
    this.passwordInput = page
      .locator(
        'input[type="password"], input[name*="password" i], input[placeholder*="password" i]',
      )
      .first();
    this.loginButton = page
      .locator(
        'button[type="submit"], button:has-text("Login"), button:has-text("Log In")',
      )
      .first();

    this.sidebarToggleBtn = page
      .locator('[data-sidebar="trigger"]')
      .or(page.locator("button:has(svg.lucide-panel-left)"));
  }

  async login(email, password) {
    if (!this.page.url().includes("/login")) {
      const emailVisible = await this.emailInput
        .isVisible({timeout: 2000})
        .catch(() => false);
      if (!emailVisible) {
        await this.ensureSidebarExpanded();
        return;
      }
    }

    await this.fill(this.emailInput, email || "", {timeout: 15_000});
    await this.fill(this.passwordInput, password || "", {timeout: 15_000});
    await this.click(this.loginButton, {timeout: 15_000});
    await WaitUtils.waitForPageLoad(this.page, 15000);
    await this.ensureSidebarExpanded();
  }

  async ensureSidebarExpanded() {
    const sidebar = this.page
      .locator('[data-sidebar="sidebar"], aside')
      .first();
    const box = await sidebar.boundingBox().catch(() => null);
    const isCollapsed = box && box.width < 100;
    const toggle = this.sidebarToggleBtn.first();
    if (
      isCollapsed &&
      (await toggle.isVisible({timeout: 2500}).catch(() => false))
    ) {
      await toggle.click().catch(() => {});
    }
  }
}
```

> **Tip:** **Resilient Multi-Selector & BoundingBox Check:** Comma-separated CSS selectors (`input[type="email"], input[name*="email" i]`) act as a fallback chain if markup changes slightly, and `sidebar.boundingBox()` detects narrow icon-only sidebars (`width < 100px`) so navigation links are always expanded before clicking.

#### 4. `pages/admissionPage.js` & Playwright Locator Strategy

```javascript
import {expect} from "@playwright/test";
import path from "path";
import fs from "fs";
import {WaitUtils} from "../utils/WaitUtils.js";
import {VerificationUtils} from "../utils/VerificationUtils.js";
import config from "../config/env.js";
import {getDateButtonLocator} from "../utils/dateSelect.js";

export class AdmissionPage {
  constructor(page) {
    this.page = page;
    this.isLateralAdmission = false;

    this.studentsAdmissionMenuBtn = page.getByRole("button", {
      name: "Students & Admission",
    });
    this.admissionManagementLink = page.getByRole("link", {
      name: "Management",
      exact: true,
    });
    this.addNewApplicationBtn = page.getByRole("button", {
      name: "Add New Application",
    });
    this.closeInstructionsBtn = page.getByRole("button", {
      name: "Close instructions",
    });

    // Step 1 Locators
    this.dteAppNumberInput = page.getByRole("textbox", {
      name: "DTE Application Number *",
    });
    this.dobDropdown = page.getByRole("combobox", {name: "Date of Birth"});
    this.dobSelectBtn = getDateButtonLocator(page, config.dobDateButton, {
      allowAnyWeekday: !process.env.DOB_DATE_BUTTON,
    });
    this.step2Btn = page.getByRole("button", {name: "Step 2"});
    this.submitAndContinueBtn = page.getByRole("button", {
      name: "Submit form and continue",
    });
    this.backToFormBtn = page.getByRole("button", {name: "Back to Form"});
  }

  async navigateToAdmissionForm() {
    await this.navigateToAdmissionManagement();
    await this.addNewApplicationBtn.click();
    await this.wait(2000);
    await this.closeInstructionsBtn.click();
    await this.zoomOutBrowser();
  }

  async enterAndVerifyOtp(otpValue = config.staticOtp || "123456") {
    const otpInput = this.page
      .locator('#otp, input[data-input-otp="true"]')
      .first();
    await otpInput.waitFor({state: "visible", timeout: 8000}).catch(() => {});
    if (!(await otpInput.isVisible().catch(() => false))) return;

    await otpInput.click({force: true}).catch(() => {});
    await otpInput
      .pressSequentially(String(otpValue), {delay: 100})
      .catch(() => {});
    const verifyBtn = this.page
      .getByRole("button", {name: "Verify OTP"})
      .first();
    if (await verifyBtn.isVisible().catch(() => false)) await verifyBtn.click();
  }

  async submitApplication() {
    if (
      await this.submitAndContinueBtn
        .isVisible({timeout: 5000})
        .catch(() => false)
    ) {
      await this.submitAndContinueBtn.scrollIntoViewIfNeeded();
      await this.submitAndContinueBtn.click();
      await this.wait(2000);
    }
    if (
      await this.backToFormBtn.isVisible({timeout: 5000}).catch(() => false)
    ) {
      await this.backToFormBtn.click();
      await this.wait(1000);
    }
  }
}
```

##### Under the Hood

- **Lazy locators:** Creating `this.dteAppNumberInput = page.getByRole(...)` inside `constructor(page)` does not query the screen yet — Playwright evaluates the locator fresh each time `.fill()` or `.click()` executes, eliminating stale element errors!
- **Why `pressSequentially()` for OTP?** React `shadcn/ui InputOTP` manages 6 slot boxes by listening to individual `keydown`/`input` keystrokes. `.fill('123456')` injects text instantaneously and often leaves **Verify OTP** disabled; `pressSequentially(otp, { delay: 100 })` simulates human typing digit by digit.
- **Why `backToFormBtn.click()`?** In a 40-student loop, clicking **Back to Form** resets Step 1 cleanly so iteration `i + 1` begins immediately without reloading the sidebar.

#### 5. Connections, Locator Priority & POM Rules

```text
[fixtures/baseFixture.js] ──uses──▶ [pages/loginPage.js] ──extends──▶ [pages/BasePage.js]
                                                                               │
                                                                               ▼
[final_generalUG_loopadmission.spec.js] ──uses──▶ [pages/admissionPage.js] ──▶ [utils/WaitUtils.js]
                                                        │
                                                        ├──▶ [config/env.js] (staticOtp, dateButton)
                                                        └──▶ [utils/dateSelect.js] (getDateButtonLocator)
```

##### Playwright Locator Priority (Best → Last Resort)

| Priority | Method                                | Example                                           |
| -------- | ------------------------------------- | ------------------------------------------------- |
| 1 (Best) | `getByRole()`                         | `page.getByRole('button', { name: 'Step 2' })`    |
| 2        | `getByLabel()` / `getByPlaceholder()` | `page.getByPlaceholder('Enter OTP')`              |
| 3        | `getByTestId()` / Stable attributes   | `page.locator('[data-sidebar="trigger"]')`        |
| 4 (Last) | Complex XPath                         | Avoid brittle paths like `//div[3]/div[2]/button` |

##### Practical Example

```javascript
await admissionPage.fillStep1BasicDetails(data, program);
await admissionPage.submitApplication();
```

Behind those 2 lines, Playwright fills DTE number, selects UG/General/CAP/B.Tech, picks `UG-Mechanical Engineering`, selects a paying category, verifies student mobile + email OTPs, picks DOB, submits, and resets to Step 1.

#### VS Code Explorer Highlight for This Step

```text
pages/  # Page Object Model (A–Z)
  admissionPage.js  # Steps 1–10 + InputOTP + submit
  BasePage.js  # parent click/fill/wait
  loginPage.js  # extends BasePage + sidebar
```

---

### Step 6: Write final_generalUG_loopadmission.spec.js & Run

> **टेस्ट लिहिणे, तपासणी जोडणे आणि रन करणे**

#### Quick Notes (English & Marathi)

- **Test LOOP_COUNT=1 first:** Validate in 45 seconds before launching a 40-student batch.
- **Clear PowerShell Env vars:** Run Remove-Item Env:LOOP_COUNT after temporary overrides so .env LOOP_COUNT=40 takes effect again.
- **Use web-first assertions:** Prefer await expect(locator).toBeVisible() (auto-retries) over expect(await locator.isVisible()).toBe(true).

#### 1. What to Do & Where Files Live — _काय करायचे आणि कुठे ठेवायचे?_

1. Ensure department data exists in `mechanicalData.js` and upload files exist in `data/`.
2. Write `final_generalUG_loopadmission.spec.js` inside `tests/StartToEnd/demo_mechanical_department/admission/`.
3. Add assertion checks (`expect` / `VerificationUtils`) to verify each submission succeeded.
4. Register created records with `cleanupManager.register(...)`.

```text
Testsuite/
├── data/
│   ├── file-sample_150kB.pdf    ← Uploaded in Step 6 & Step 8
│   ├── photo.png                ← Uploaded in Step 8 (Student photo)
│   └── download.png             ← Uploaded in Step 8 (Signature)
└── tests/
    └── StartToEnd/
        └── demo_mechanical_department/
            ├── mechanicalData.js                         ← Department program metadata
            └── admission/
                └── final_generalUG_loopadmission.spec.js ← Your executable test spec
```

> **Tip:** **Why instantiate new AdmissionPage() BEFORE the for loop:** Creating `const admissionPage = new AdmissionPage(loggedInPage)` once before the loop avoids re-allocating 50+ locators 40 times and keeps iteration transitions fast and clean.

#### 2. Complete `mechanicalData.js` & `final_generalUG_loopadmission.spec.js`

```javascript
// mechanicalData.js
export const departmentMeta = {
  departmentName: "Department of Mechanical Engineering",
  programName: "UG-Mechanical Engineering",
  programCode: "UG-Mech",
  examProgram: "BTechMechanical",
  abbreviation: "B.Tech",
};
```

```javascript
// final_generalUG_loopadmission.spec.js
import {test, expect} from "../../../../fixtures/baseFixture.js";
import path from "path";
import config from "../../../../config/env.js";
import {AdmissionPage} from "../../../../pages/admissionPage.js";
import {generateAdmissionData} from "../../../../utils/dataGenerator.js";
import {departmentMeta} from "../mechanicalData.js";
import {cleanupManager} from "../../../../utils/CleanupManager.js";

const program = departmentMeta.programName;

test("Run Admission Application creation loop with Page Objects and Dynamic Data", async ({
  loggedInPage,
}) => {
  const admissionPage = new AdmissionPage(loggedInPage);

  const pdfPath = path.resolve("data/file-sample_150kB.pdf");
  const imagePath = path.resolve("data/photo.png");
  const signPath = path.resolve("data/download.png");

  await admissionPage.navigateToAdmissionForm();

  const loopCount = config.loopCount;
  for (let i = 0; i < loopCount; i++) {
    console.log(`\n🚀 Starting Application Iteration ${i + 1} of ${loopCount}`);

    const data = generateAdmissionData();
    await admissionPage.fillStep1BasicDetails(data, program);
    await admissionPage.fillStep2PersonalDetails(data);
    await admissionPage.fillStep3AddressDetails(data);
    await admissionPage.fillStep4ParentDetails(data);
    await admissionPage.fillStep5EducationDetails();
    await admissionPage.fillStep6ExamScoresAndUpload(pdfPath);
    await admissionPage.uploadAllDocuments(pdfPath, imagePath, signPath);
    await admissionPage.submitApplication();

    // Recommended assertion: verify form reset cleanly for next iteration
    // await expect(admissionPage.dteAppNumberInput).toBeVisible({ timeout: 10_000 });

    cleanupManager.register("admissions", {
      email: data.email,
      dteNumber: data.dteNumber,
      mobile: data.mobile,
      program,
    });
  }
});
```

#### 3. Web-First Assertions, Cleanup & Complete Framework Connections

- `path.resolve('data/...')` works on any drive/user as long as Playwright runs from `Testsuite/`.
- `navigateToAdmissionForm()` runs once before the loop; `submitApplication()` clicks **Back to Form** to reset for iterations `2..40`.
- `cleanupManager.register('admissions', ...)` logs created student metadata (`{ item, runId, timestamp }`) into `test-results/.cleanup-manifest.json` for traceability or optional teardown.

> **Tip:** **Web-First Auto-Retrying Assertions vs Flaky Boolean Checks:** Always write `await expect(admissionPage.dteAppNumberInput).toBeVisible({ timeout: 10_000 })` (Playwright keeps polling until visible or 10s expires), NEVER `expect(await locator.isVisible()).toBe(true)` (checks only once at that exact millisecond and fails if the screen takes 200ms to render!).

```text
1. .env / config/env.js      ──▶ loopCount (40), staticOtp (123456), dateButton
2. fixtures/baseFixture.js   ──▶ logs TEST START, auto-logs in -> gives loggedInPage
3. mechanicalData.js         ──▶ gives program = 'UG-Mechanical Engineering'
4. utils/dataGenerator.js    ──▶ generates fresh data per student
5. pages/admissionPage.js    ──▶ runs Steps 1–10 UI clicks & uploads from data/
6. utils/VerificationUtils   ──▶ verifies toast / student row in table
7. utils/CleanupManager.js   ──▶ writes test-results/.cleanup-manifest.json
```

#### 4. Validate & Run in 3 Steps — _टेस्ट तपासून रन कशी करायची_

| Stage            | Command                                                    | What It Catches in Seconds                                                           |
| ---------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Step A: Lint     | `npx eslint <spec>`                                        | Syntax typos, undefined vars, accidental `test.only` (takes ~2s, no browser).        |
| Step B: List     | `npx playwright test --list <spec>`                        | Broken relative `import` paths or malformed `.env` config before launching Chromium. |
| Step C: Smoke 1x | `$env:LOOP_COUNT="1"; npx playwright test <spec> --headed` | Live UI changes (like expired `DATE_BUTTON`) in ~45s instead of waiting 15 minutes!  |

```bash
cd Testsuite
npx eslint tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js
npx playwright test --list tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js
$env:LOOP_COUNT="1"; npx playwright test tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js --headed
```

##### Then run the full batch (`LOOP_COUNT=40` from `.env`):

```bash
Remove-Item Env:LOOP_COUNT -ErrorAction SilentlyContinue
npx playwright test tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js
```

#### VS Code Explorer Highlight for This Step

```text
data/  # download.png, file-sample_150kB.pdf, photo.png
test-results/
  .cleanup-manifest.json  # registered student IDs
tests/StartToEnd/demo_mechanical_department/
  admission/
    final_generalUG_loopadmission.spec.js  # Steps 1–10 loop test
  mechanicalData.js  # UG-Mechanical Engineering
```

---

### Step 7 (Final Step): Reports, Logs, Global Teardown & Debugging

> **रिपोर्ट्स, लॉग्स, क्लीनअप आणि एरर शोधणे**

![QARP End-to-End Test Framework Execution and Reporting Architecture](frontend/assets/images/qarp-framework-architecture.svg)

#### Quick Notes (English & Marathi)

- **Read error.log first:** Check the first Error: line — it shows the exact locator and line number in pages/.
- **Keep newest 5 reports:** globalTeardown calls purgeStaleReports(5) automatically so reports/ never fills disk.
- **Use WAIT_ON_FAILURE=true:** Keeps the browser open 15s when a headed debug run fails so you can inspect the DOM.

#### 1. Where Reports, Logs & Artifacts Are Stored — _सर्व फाइल्स कुठे सेव्ह होतात?_

Configured in `playwright.config.js` and `Logger.js`:

```text
Testsuite/
├── reports/
│   ├── custom/
│   │   ├── index.html                  ← Latest Custom HTML Report (best dashboard!)
│   │   ├── report_<runId>.html         ← Timestamped history copy
│   │   ├── screenshots/                ← Failure screenshots copied here
│   │   ├── videos/                     ← Recorded .webm videos
│   │   └── traces/                     ← .zip Playwright traces (on retry)
│   ├── results/
│   │   └── index.html                  ← Standard Playwright HTML Report
│   ├── allure-results/                 ← Raw Allure JSON + attachment files
│   ├── failure/                        ← Raw Playwright outputDir artifacts
│   └── logs/
│       ├── execution.log               ← All INFO/STEP/WARN/ERROR logs (attached to tests!)
│       └── error.log                   ← Only ERROR logs (quick failure summary)
└── test-results/
    └── .cleanup-manifest.json          ← List of created admissions/records by runId
```

| Artifact                 | Best For Answering...                                                           |
| ------------------------ | ------------------------------------------------------------------------------- |
| `reports/logs/error.log` | _"Which exact locator and line number threw an exception?"_                     |
| `screenshots/`           | _"Was a validation modal, toast, or blank screen visible at failure time?"_     |
| `videos/` (`.webm`)      | _"What happened in the 5 seconds leading up to the failure?"_                   |
| `traces/` (`.zip`)       | _"What were the exact DOM snapshots, console logs, and network API responses?"_ |

#### 2. Reporters & Global Teardown — _रिपोर्टर्स आणि क्लीनअप_

```javascript
// playwright.config.js
const reportDir = path.resolve(__dirname, "reports");
module.exports = defineConfig({
  globalTeardown: "./utils/globalTeardown.js",
  outputDir: path.join(reportDir, "failure"),
  reporter: [
    ["./utils/CustomHTMLReporter.js"],
    ["html", {open: "never", outputFolder: path.join(reportDir, "results")}],
    ["list"],
    ["allure-playwright", {resultsDir: path.join(reportDir, "allure-results")}],
  ],
  use: {
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: process.env.VIDEO_MODE || envConfig.videoMode || "retain-on-failure",
  },
});
```

```javascript
// utils/globalTeardown.js & CleanupManager.js
async function globalTeardown(config) {
  const cleanupManager = new CleanupManager({reuseActiveRun: true});
  await cleanupManager.performGlobalTeardown();
  // purgeStaleReports(5) keeps newest 5 items per folder
  // executeDBCleanup() runs ONLY if ENABLE_DB_CLEANUP === 'true'
}
```

```text
Test finishes (Pass or Fail)
   ├──▶ baseFixture.js (logger) ──▶ writes Pass/Fail + attaches reports/logs/execution.log
   ├──▶ CustomHTMLReporter.onEnd() ──▶ writes reports/custom/index.html + copies screenshots/videos
   ├──▶ Playwright HTML + Allure  ──▶ writes reports/results/ & reports/allure-results/
   └──▶ globalTeardown.js         ──▶ purgeStaleReports(5) + cleanTempFiles() + optional DB cleanup
```

> **Tip:** **globalTeardown vs afterAll:** `test.afterAll` runs per test file/worker, whereas `globalTeardown` runs **once after every worker across the entire test suite finishes** — ideal for pruning old reports and summarizing cleanup.

#### 3. Commands to View Reports & Trace Viewer Deep Dive — _रिपोर्ट पाहण्याच्या कमांड्स_

```bash
cd Testsuite

# 1. Open Custom HTML Dashboard (Easiest & cleanest view!)
npm run report:custom

# 2. Open Playwright's Built-in HTML Report
npx playwright show-report reports/results

# 3. Generate & Open Allure Report
npm run allure:serve
# (Or generate to reports/allure-report then open:)
npm run allure:generate
npm run allure:open

# 4. Open a Trace ZIP file (if a retry recorded one)
npx playwright show-trace reports/custom/traces/trace_1.zip
```

- **What Trace Viewer shows you:** Hover over any action in the timeline to inspect **Before / Action / After** DOM snapshots (interactive, not flat images!), console errors, and the full HTTP network waterfall.
- **Note on `trace: 'on-first-retry'`:** Traces record only when `retries >= 1` and a test fails once then retries, keeping first-pass runs fast.

#### 4. 4-Layer Debugging Method & Top 6 Common Errors — _एरर कसे ओळखायचे आणि सोडवायचे_

1. **Layer 1 — Error Log:** Read the first `Error:` line in `reports/logs/error.log` for exact locator & file line (e.g., `pages/admissionPage.js:494`).
2. **Layer 2 — Visual Evidence:** Open `reports/custom/index.html` (`npm run report:custom`), filter by Failed, and inspect Screenshot & Video.
3. **Layer 3 — Single-Loop Reproduction:** Run `LOOP_COUNT=1` with `--headed` and `WAIT_ON_FAILURE=true` so the browser stays open 15s on failure.
4. **Layer 4 — Step-by-Step Inspector:** Run with `--debug` to pause line-by-line and test locators directly inside the live browser.

```bash
cd Testsuite
$env:LOOP_COUNT="1"; npx playwright test tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js --headed
$env:LOOP_COUNT="1"; npx playwright test tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js --debug
$env:LOOP_COUNT="1"; $env:WAIT_ON_FAILURE="true"; npx playwright test tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js --headed
```

| Error You See                                                       | Why It Happened (मराठी + English)                                                                        | Exact Fix                                                                                |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `Timeout ... waiting for getByRole('button', { name: '... 1st,' })` | Month changed, so calendar weekday/month changed. — _महिना बदलल्याने कॅलेंडर बटणाचे नाव बदलले._          | Update `DATE_BUTTON` in `Testsuite/.env` (e.g. `"Tuesday, December 1st,"`).              |
| `ENOENT: no such file or directory ... data/photo.png`              | Command ran from parent folder instead of `Testsuite/`. — _चुकीच्या फोल्डरमधून कमांड चालवली._            | Always run `cd Testsuite` first.                                                         |
| Test lands on `/login` & fails on `navigateToAdmissionForm`         | Cached `.auth/session.json` expired or wrong credentials. — _लॉगिन सेशन एक्सपायर झाले._                  | Delete `Testsuite/.auth/session.json` and check `.env` credentials.                      |
| Loop #1 passes, Loop #2 fails on Step 1                             | **Back to Form** button wasn't clicked or modal blocked it. — _दुसऱ्या लूपसाठी रिकामा फॉर्म उघडला नाही._ | Watch Loop #1 → #2 transition with `--headed` in `admissionPage.js`.                     |
| Stuck on `Verify OTP` button (disabled)                             | `STATIC_OTP` changed or OTP missed keystrokes. — _OTP चुकीचा किंवा टाइप व्यवस्थित झाले नाही._            | Verify `STATIC_OTP=123456` in `.env` and keep `SLOWMO=500` or `1000`.                    |
| `Test timeout of 600000ms exceeded`                                 | 40 full loops with `SLOWMO=1000` took > 10 min. — _४० लूप चालवायला १० मिनिटांपेक्षा जास्त वेळ लागला._    | Test with `LOOP_COUNT=2` locally, or set `$env:TEST_TIMEOUT="1800000"; $env:SLOWMO="0"`. |

#### VS Code Explorer Highlight for This Step

```text
reports/
  allure-results/  # Allure raw JSON
  custom/  # index.html, screenshots, videos, traces
  logs/  # execution.log + error.log
  results/  # Playwright HTML report
test-results/.cleanup-manifest.json  # created IDs by runId
utils/globalTeardown.js  # purgeStaleReports(5) + CleanupManager
```

---

### Step 8: Scaling to New Departments, Pre/Post Hooks, ESLint & CI/CD

> **नवीन विभाग, कोड तपासणी आणि GitHub Actions**

#### Quick Notes (English & Marathi)

- **Scale in 2 minutes:** Reuse AdmissionPage + baseFixture; change only ../mechanicalData.js to ../environmentalData.js.
- **Per-test hooks:** Use test.beforeEach and test.afterEach + captureScreenshot() for multi-case suites like login.spec.js.
- **ESLint + GitHub CI:** Run npm run lint:framework before pushing; use if: always() in CI so failure reports still upload.

#### 1. What to Do & Where Files Live — _काय करायचे आणि कुठे असतात?_

1. Reuse `AdmissionPage` + `baseFixture.js` + `dataGenerator.js` across departments by changing only the data file import (`mechanicalData.js` → `environmentalData.js`).
2. Use `test.beforeEach` / `test.afterEach` when tests need per-test setup or failure screenshots.
3. Run ESLint before committing code, and automate CI runs with `.github/workflows/playwright.yml`.

१० विभागांसाठी १० वेळा वेगळा पेज कोड लिहायची गरज नसते — फक्त डेटा फाइल बदलली की तीच टेस्ट नवीन विभागासाठी चालते. तसेच ESLint कोडमधील चुका आधीच पकडतो.

```text
Testsuite/
├── .github/workflows/playwright.yml               ← CI pipeline (runs Playwright on Git push/PR)
├── eslint.config.mjs                              ← Code quality & Playwright lint rules
└── tests/
    ├── 1_loginPage/login.spec.js                  ← Example of beforeEach / afterEach / expect
    └── StartToEnd/
        ├── demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js
        └── demo_environmental_department/admission/generalUG_loopadmission.spec.js
```

#### 2. Example A: Scaling Admission to Environmental Department (Data-Driven Design)

**Only line 6 changes** (`../environmentalData.js` instead of `../mechanicalData.js`), plus picking a random photo (`Photo1.png`–`Photo5.png`):

```javascript
import {test, expect} from "../../../../fixtures/baseFixture.js";
import path from "path";
import config from "../../../../config/env.js";
import {AdmissionPage} from "../../../../pages/admissionPage.js";
import {generateAdmissionData} from "../../../../utils/dataGenerator.js";
import {departmentMeta} from "../environmentalData.js"; // <-- ONLY data file changed!

const program = departmentMeta.programName; // 'UG-Environmental Engineering'

test("Run Admission Application creation loop with Page Objects and Dynamic Data", async ({
  loggedInPage,
}) => {
  const admissionPage = new AdmissionPage(loggedInPage);
  const pdfPath = path.resolve("data/file-sample_150kB.pdf");
  const signPath = path.resolve("data/download.png");

  await admissionPage.navigateToAdmissionForm();

  const loopCount = config.loopCount;
  for (let i = 0; i < loopCount; i++) {
    const data = generateAdmissionData();
    const randomPhotoNum = Math.floor(Math.random() * 5) + 1; // 1 to 5
    const imagePath = path.resolve(`data/Photo${randomPhotoNum}.png`);

    await admissionPage.fillStep1BasicDetails(data, program);
    await admissionPage.fillStep2PersonalDetails(data);
    await admissionPage.fillStep3AddressDetails(data);
    await admissionPage.fillStep4ParentDetails(data);
    await admissionPage.fillStep5EducationDetails();
    await admissionPage.fillStep6ExamScoresAndUpload(pdfPath);
    await admissionPage.uploadAllDocuments(pdfPath, imagePath, signPath);
    await admissionPage.submitApplication();
  }
});
```

> **Tip:** **Why Data-Driven Architecture Matters:** Because every selector and workflow lives inside `AdmissionPage`, onboarding Mechanical, Civil, Electrical, or Environmental engineering requires **zero duplicate UI automation code** — only department metadata changes.

पहा किती सोपे आहे! `AdmissionPage`, `baseFixture.js`, आणि `generateAdmissionData` तेच वापरले — फक्त `../environmentalData.js` बदलले की तीच पूर्ण टेस्ट Environmental विभागासाठी तयार होते!

#### 3. Example B: Using `beforeEach`, `afterEach` & `expect` (`login.spec.js`)

```javascript
const {test, expect} = require("@playwright/test");
const config = require("../../config/env");
const {LoginPage} = require("../../pages/loginPage");
const {captureScreenshot, waitOnFailure} = require("../../utils/testUtils");

test.describe("Login module automation suite", () => {
  let loginPage;

  // PRE-CONDITION: Runs before EVERY test in this describe block
  test.beforeEach(async ({page}, testInfo) => {
    testInfo.setTimeout(90_000);
    loginPage = new LoginPage(page);
    await loginPage.openLoginPage(config.baseURL);
  });

  // POST-CONDITION: Runs after EVERY test — saves screenshot if failed
  test.afterEach(async ({page}, testInfo) => {
    if (testInfo.status !== testInfo.expectedStatus) {
      await captureScreenshot(testInfo, page, "login-failure");
      await waitOnFailure(testInfo, 15000);
    }
  });

  test("TC-LGN-001 positive login with valid credentials", async ({page}) => {
    test.skip(
      !config.email || !config.password,
      "Credentials are not configured.",
    );
    await loginPage.login(config.email, config.password);
    await expect(page).toHaveURL(/dashboard|home|profile|account|admin/i, {
      timeout: 25_000,
    });
  });

  test("TC-LGN-002 invalid credentials show an error", async ({page}) => {
    await loginPage.login("invalid@example.com", "wrong-password");
    await expect(page).not.toHaveURL(/dashboard|home|profile|account/i);
  });
});
```

- `test.describe(...)` groups related positive and negative test cases into one isolated suite.
- `test.beforeEach` runs fresh before each test case (Notice `TC-LGN-001` & `TC-LGN-002` each get a brand-new browser context!).
- `testInfo.status !== testInfo.expectedStatus` is safer than checking `status === 'failed'` because it also respects timeouts and `test.fail()` annotations.

#### 4. ESLint Rules (`eslint.config.mjs`) & GitHub Actions (`playwright.yml`)

| Rule / CI Step                             | What It Prevents or Automates                                                                           |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `'no-undef': 'error'`                      | Catches misspelled variable/import names immediately before runtime.                                    |
| `'playwright/no-focused-test': 'error'`    | Blocks `test.only(...)` so one developer never accidentally disables CI tests for everyone else.        |
| `'playwright/no-wait-for-timeout': 'warn'` | Encourages smart waits instead of slow fixed sleeps inside `tests/**/*.js`.                             |
| `npm ci` (in GitHub Actions)               | Clean reproducible install strictly from `package-lock.json` (faster & safer than `npm install` in CI). |
| `npx playwright install --with-deps`       | Installs browser binaries PLUS required Linux OS shared libraries on Ubuntu CI runners.                 |
| `if: always()` on upload step              | Ensures `reports/` still uploads to GitHub Actions artifacts even when a test fails!                    |

```bash
cd Testsuite
npm run lint:framework
npx eslint tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js
npm run lint:fix
```

#### VS Code Explorer Highlight for This Step

```text
Testsuite/
  .github/workflows/
    playwright.yml  # CI pipeline
  tests/1_loginPage/login.spec.js  # beforeEach / afterEach
  tests/StartToEnd/
    environmentalData.js  # UG-Environmental Engineering
    generalUG_loopadmission.spec.js  # random Photo1..5
  eslint.config.mjs  # lint & Playwright rules
```

---

### Step 9: Advanced Framework Features

> **टॅग्स, नेटवर्क मॉनिटरिंग, Excel अपलोड आणि UI मोड**

#### Quick Notes (English & Marathi)

- **Run tagged subsets:** Use @sanity or @smoke with --grep to avoid running 100+ tests for quick checks.
- **Monitor backend APIs:** networkInterceptor.js activates when ENABLE_NETWORK_INTERCEPTOR=true or RUNNER_PORT is set.
- **Time-travel debugging:** Use npx playwright test --ui to inspect DOM snapshots, console, and network calls per step.

#### 1. Test Tags (`utils/tagUtils.js`) — Suite Filtering Strategy

When you have 100+ specs across 10 departments, running everything takes hours. Tags let your team run fast focused batches based on the release stage:

शंभर टेस्ट एकत्र चालवायला खूप वेळ लागतो. टॅग्स वापरून तुम्ही फक्त महत्त्वाच्या `@sanity` किंवा `@smoke` टेस्ट निवडून चालवू शकता.

```javascript
// utils/tagUtils.js
export const tagUtils = {
  BVT: "@bvt",
  SANITY: "@sanity",
  REGRESSION: "@regression",
  SMOKE: "@smoke",
  E2E: "@e2e",
};
```

| Tag                    | When to Run                                                                | Typical Duration |
| ---------------------- | -------------------------------------------------------------------------- | ---------------- |
| `@bvt` / `@smoke`      | Every Pull Request or after a new deployment (Login + critical path check) | 2–5 minutes      |
| `@sanity`              | Before QA sign-off on a feature build                                      | 15–30 minutes    |
| `@regression` / `@e2e` | Nightly scheduled pipeline (full 40-loop Start-to-End ERP flows)           | 1+ hour          |

```javascript
import {tagUtils} from "../../../../utils/tagUtils.js";

test(
  "Run UG Mechanical Admission",
  {tag: [tagUtils.REGRESSION, tagUtils.SANITY]},
  async ({loggedInPage}) => {
    // ...
  },
);
```

```bash
cd Testsuite
npx playwright test --grep "@sanity"
npx playwright test --grep "@smoke|@bvt"
npx playwright test --grep-invert "@regression"
```

#### 2. Live API / Network Monitoring (`utils/networkInterceptor.js`)

Sometimes the UI spins forever because a backend API returned `500 Internal Server Error` or `400 Bad Request` without showing a toast. `networkInterceptor.js` listens to `page.on('response', ...)` and forwards API diagnostics to the runner UI.

कधी-कधी बटण दाबूनही काम होत नाही कारण मागून API मध्ये `400` किंवा `500` एरर आलेला असतो. हे तपासण्यासाठी `networkInterceptor.js` वापरले जाते.

```javascript
const STATIC_RESOURCE_TYPES = new Set(["image", "font", "stylesheet", "media"]);

export async function attachNetworkInterceptor(page, runnerPort = 9319) {
  if (!page) return;
  // Fast performance gate: disabled unless ENABLE_NETWORK_INTERCEPTOR=true or RUNNER_PORT is set
  const isEnabled =
    process.env.ENABLE_NETWORK_INTERCEPTOR === "true" ||
    !!process.env.RUNNER_PORT;
  if (!isEnabled) return;

  page.on("response", async (response) => {
    const request = response.request();
    const resourceType = request.resourceType() || "fetch";
    if (STATIC_RESOURCE_TYPES.has(resourceType)) return; // Skip heavy images/CSS/fonts
    // Captures fetch/xhr method, status, duration, headers, and JSON body...
  });
}
```

> **Tip:** **Performance Gate & Noise Filtering:** Two smart optimizations live here: 1) When neither `ENABLE_NETWORK_INTERCEPTOR=true` nor `RUNNER_PORT` is set, it returns immediately with zero CPU overhead; 2) `STATIC_RESOURCE_TYPES` ignores images, fonts, and CSS so only real JSON API calls (`fetch`/`xhr`) are logged.

#### 3. UI Loop vs Bulk Excel Upload (`AdmissionPage.uploadBulkCapAdmissionFile`)

| Criteria          | UI Loop (`final_generalUG_loopadmission.spec.js`)                                                                                             | Bulk Excel Upload (`uploadBulkCapAdmissionFile`)                                                                                                                       |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **How it works**  | Fills Steps 1–10 on screen for each student (`LOOP_COUNT=40`) including OTPs & PDFs. — _प्रत्येक विद्यार्थ्याचा पूर्ण फॉर्म UI वर भरला जातो._ | Generates `.xlsx` via `exceljs` (`data/fill_cap_template.js`) and uploads the spreadsheet in one click. — _Excel शीट तयार करून एकाच क्लिकमध्ये विद्यार्थी अपलोड करणे._ |
| **Best used for** | Testing real user validation, React dropdowns, InputOTP, and file uploads.                                                                    | Seeding 50–100 students rapidly before testing downstream fee/exam modules.                                                                                            |
| **Speed**         | ~45s per student                                                                                                                              | ~10s for an entire batch                                                                                                                                               |

#### 4. Playwright UI Mode & QARP Runner

- `.demo-ui-results/` and `.demo-playwright-run_*.mjs` belong to the visual runner configured in `package.json` (`"test:ui": "demo-ui-runner"`).
- Launch Playwright’s built-in interactive **Time-Travel UI Mode** anytime from `Testsuite/`:

```bash
cd Testsuite
npx playwright test --ui
```

##### Why Developers Love `--ui` Mode

- **Time-travel scrubbing:** Click any action (like Step 4 OTP) to see the exact interactive DOM snapshot _before_ and _after_ that click.
- **Watch Mode (👁️ icon):** Automatically re-runs your spec the instant you edit and save a Page Object or test file in VS Code.
- **Console & Network tabs:** Inspect API JSON responses side-by-side with the screenshot of every step.

#### VS Code Explorer Highlight for This Step

```text
.demo-ui-results/  # demo-ui-runner output
data/fill_cap_template.js  # exceljs bulk template generator
pages/admissionPage.js  # uploadBulkCapAdmissionFile()
utils/networkInterceptor.js  # captures fetch/xhr API responses
utils/tagUtils.js  # @bvt, @sanity, @regression, @smoke, @e2e
```

---

### Step 10 (Capstone): Hands-On Practice & Daily QA Cheat Sheet

> **प्रत्यक्ष सराव आणि संपूर्ण मार्गदर्शक**

#### Quick Notes (English & Marathi)

- **Close the assertion gap:** Call expect(admissionPage.dteAppNumberInput).toBeVisible() right after submitApplication().
- **Practice 30-line template:** Use practice_admission_check.spec.js with tagUtils.SMOKE to verify Step 1 → Step 2 quickly.
- **Bookmark the cheat sheet:** Keep the 9 essential commands and 8 .env overrides handy for daily QA & interviews.

#### 1. Hands-On Exercise Option A: Add `expect` to `final_generalUG_loopadmission.spec.js`

Remember in Step 6, `expect` was imported on line 1, but never called inside the loop! Without an assertion, a test only proves no click threw an error — adding `expect` proves the form actually submitted and reset cleanly.

`submitApplication()` नंतर फॉर्म खरंच सबमिट होऊन पुढच्या विद्यार्थ्यासाठी Step 1 पुन्हा उघडले का हे तपासण्यासाठी `expect` जोडा.

```javascript
// --- STEP 9-10 & Submission: Declaration & Final Submit ---
console.log("  -> Submitting Final Form...");
await admissionPage.submitApplication();

// Verify Step 1 DTE input is visible again (proves submission finished & Back to Form worked)
await expect(admissionPage.dteAppNumberInput).toBeVisible({timeout: 10_000});
```

> **Tip:** **What happens if submission fails with a server validation toast:** If Step 10 fails to submit, the modal stays on Step 10 and **Back to Form** never appears. After 10 seconds, `expect(dteAppNumberInput).toBeVisible()` automatically fails the test on that exact iteration and saves a screenshot!

#### 2. Option B: Build a Practice Spec From Scratch (30-Line Template)

Create `Testsuite/tests/StartToEnd/demo_mechanical_department/admission/practice_admission_check.spec.js`:

```javascript
import {test, expect} from "../../../../fixtures/baseFixture.js";
import config from "../../../../config/env.js";
import {AdmissionPage} from "../../../../pages/admissionPage.js";
import {generateAdmissionData} from "../../../../utils/dataGenerator.js";
import {departmentMeta} from "../mechanicalData.js";
import {tagUtils} from "../../../../utils/tagUtils.js";

test.describe("Practice UG Mechanical Admission Suite", () => {
  test(
    "TC-PRAC-001 Fill Step 1 and verify Step 2 opens",
    {tag: [tagUtils.SMOKE]},
    async ({loggedInPage}) => {
      const admissionPage = new AdmissionPage(loggedInPage);
      const data = generateAdmissionData();

      await admissionPage.navigateToAdmissionForm();
      await expect(admissionPage.dteAppNumberInput).toBeVisible({
        timeout: 10_000,
      });

      await admissionPage.fillStep1BasicDetails(
        data,
        departmentMeta.programName,
      );

      // Verify Step 2 field ("Place of Birth *") became visible!
      await expect(admissionPage.placeOfBirthInput).toBeVisible({
        timeout: 10_000,
      });
      console.log(
        `✅ Verified Step 1 → Step 2 for ${data.firstName} (OTP: ${config.staticOtp})`,
      );
    },
  );
});
```

##### How It Executes at Runtime

1. `baseFixture.js` logs in (or restores `.auth/session.json`) and provides `loggedInPage`.
2. `generateAdmissionData()` generates a fresh Indian student + mobile + email + DTE number.
3. `fillStep1BasicDetails()` fills Step 1, verifies student OTP via `config.staticOtp`, picks DOB via `config.dateButton`, and clicks **Step 2**.
4. `expect(placeOfBirthInput).toBeVisible()` confirms Step 2 actually loaded!

```bash
cd Testsuite
npx eslint tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js
npx playwright test --list tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js
$env:LOOP_COUNT="1"; npx playwright test tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js --headed
npm run report:custom
```

#### 3. Daily QA Cheat Sheet — Essential Commands & `.env` Overrides

| Goal — _काय करायचे आहे?_          | Command (run inside `Testsuite/`)                 |
| --------------------------------- | ------------------------------------------------- |
| List all tests without running    | `npx playwright test --list`                      |
| Run 1 spec with visible browser   | `npx playwright test <file.spec.js> --headed`     |
| Step-by-step live debugger        | `npx playwright test <file.spec.js> --debug`      |
| Interactive time-travel UI mode   | `npx playwright test --ui`                        |
| Run only `@sanity` tagged tests   | `npx playwright test --grep "@sanity"`            |
| Open Custom HTML Report           | `npm run report:custom`                           |
| Open Playwright HTML Report       | `npx playwright show-report reports/results`      |
| Open Allure Report                | `npm run allure:serve`                            |
| Check ESLint on framework & tests | `npm run validate` or `npx eslint <file.spec.js>` |

##### `.env` & Terminal Overrides

| Variable          | Default                    | What It Controls                                                    |
| ----------------- | -------------------------- | ------------------------------------------------------------------- |
| `DATE_BUTTON`     | `"Tuesday, December 1st,"` | Calendar date button across all tests (update monthly).             |
| `LOOP_COUNT`      | `40`                       | Number of students created in loop admission spec.                  |
| `STATIC_OTP`      | `123456`                   | Static OTP bypass code for phone/email verification.                |
| `SLOWMO`          | `1000`                     | Action delay in ms (`0` = fast, `1000` = easy to watch).            |
| `VIDEO_MODE`      | `on`                       | `'on'`, `'retain-on-failure'`, or `'off'`.                          |
| `TEST_ENV`        | `dev`                      | Switches `config/env.js` between `dev` and `qa`.                    |
| `FAST_MODE`       | _(env flag)_               | `$env:FAST_MODE="true"` shrinks `WaitUtils.pause` delays to `50ms`. |
| `WAIT_ON_FAILURE` | _(env flag)_               | `$env:WAIT_ON_FAILURE="true"` pauses 15s on failure for inspection. |

#### 4. Your 10-Step Framework Map & Quick Decision Guide — _10 पायऱ्यांचा नकाशा_

1. **Step 1:** Project setup (`package.json`, `playwright.config.js`, `.gitignore`)
2. **Step 2:** Central config (`.env`, `config/env.js`, `config/config.js`)
3. **Step 3:** Reusable utilities (`Logger.js`, `WaitUtils.js`, `dataGenerator.js`, `dateSelect.js`)
4. **Step 4:** Auto-login & Pre/Post lifecycle (`fixtures/baseFixture.js`)
5. **Step 5:** Page Object Model (`BasePage.js`, `loginPage.js`, `admissionPage.js`)
6. **Step 6:** Writing tests + assertions + cleanup (`final_generalUG_loopadmission.spec.js`, `VerificationUtils.js`, `CleanupManager.js`)
7. **Step 7:** Reports, logs & debugging (`CustomHTMLReporter.js`, `globalTeardown.js`, `reports/logs/`)
8. **Step 8:** Scaling across departments + `beforeEach`/`afterEach` + ESLint + GitHub Actions CI
9. **Step 9:** Tags (`tagUtils.js`), API monitoring (`networkInterceptor.js`), Bulk Excel, & UI Mode
10. **Step 10:** Practice exercise, assertions & daily cheat sheet

> **Tip:** **Quick Decision Guide:** Want to watch actions live? Add `--headed`. Need to pause & inspect a locator? Add `--debug`. Want fast smoke feedback? Set `$env:LOOP_COUNT="1"; $env:FAST_MODE="true"`. Ready to automate a brand-new screen? Go to **Step 11 (Codegen)**!

#### VS Code Explorer Highlight for This Step

```text
reports/custom/index.html  # npm run report:custom
final_generalUG_loopadmission.spec.js  # expect(dteAppNumberInput).toBeVisible()
practice_admission_check.spec.js  # 30-line @smoke template
.env  # DATE_BUTTON, LOOP_COUNT, SLOWMO
```

---

### Step 11: Building a New Test From Scratch (codegen → POM → Spec)

> **नवीन मॉड्यूल अ‍ॅटोमेशनची पद्धत (Codegen पासून Spec पर्यंत)**

#### Quick Notes (English & Marathi)

- **Never keep raw codegen:** Always move recorded selectors into a BasePage subclass inside pages/.
- **Reuse .auth/session.json:** Use --load-storage=.auth/session.json with codegen to skip manual login while recording.
- **Verify toast or table:** Always end new tests with an expect(...) check on a toast or saved table row.

#### 1. Phase A: Record Locators Using `codegen` — _लोकेटर्स रेकॉर्ड करणे_

Guessing CSS/XPath selectors by hand wastes time and breaks easily. Even `admissionPage.js` and `facultyPage.js` used Playwright Recorder (`codegen`) to discover working locators!

हाताने XPath शोधण्यात खूप वेळ जातो आणि एरर येतात. `npx playwright codegen` वापरून तुम्ही ब्राउझरमध्ये जसे क्लिक कराल तसा कोड Playwright आपोआप तयार करून देतो.

```bash
cd Testsuite
npx playwright codegen https://demo-erp.example.com/login
```

> **Tip:** **Pro Tip: Skip Login While Recording:** If `.auth/session.json` already exists, run `npx playwright codegen --load-storage=.auth/session.json https://demo-erp.example.com/` so Codegen opens straight onto your authenticated dashboard! You can also click the **Pick Locator** target icon in the Inspector to test selectors live without recording clicks.

##### Example of Raw Codegen Output (कच्चा रेकॉर्ड केलेला कोड):

```javascript
await page.getByRole("textbox", {name: "Notice Title *"}).fill("Exam Schedule");
await page.getByRole("combobox", {name: "Publish Date"}).click();
await page.getByRole("button", {name: "Tuesday, December 1st,"}).click();
await page.getByRole("button", {name: "Save Notice"}).click();
```

_Notice: raw codegen mixes hardcoded dates and titles straight into one script — NEVER leave raw codegen directly in your final project!_

#### 2. Phase B: Convert Raw Codegen Into a Clean Page Object (`pages/noticePage.js`)

Move locators into `constructor(page)`, reuse `BasePage` & `getDateButtonLocator`, and accept dynamic parameters:

```javascript
// Testsuite/pages/noticePage.js
import {expect} from "@playwright/test";
import {BasePage} from "./BasePage.js";
import config from "../config/env.js";
import {getDateButtonLocator} from "../utils/dateSelect.js";

export class NoticePage extends BasePage {
  constructor(page) {
    super(page);
    this.titleInput = page.getByRole("textbox", {name: "Notice Title *"});
    this.publishDateCombobox = page.getByRole("combobox", {
      name: "Publish Date",
    });
    this.saveBtn = page.getByRole("button", {name: "Save Notice"});
    this.toastMsg = page.locator("[data-sonner-toast] [data-title]").first();
  }

  async createNotice(title, dateButtonName = config.dateButton) {
    await this.fill(this.titleInput, title); // Uses WaitUtils.smartFill via BasePage
    await this.click(this.publishDateCombobox); // Uses WaitUtils.smartClick via BasePage
    await getDateButtonLocator(this.page, dateButtonName).click(); // Reads DATE_BUTTON from .env!
    await this.click(this.saveBtn);
  }

  async expectNoticeSaved() {
    await expect(this.toastMsg).toBeVisible({timeout: 10_000});
  }
}
```

- **Business-level methods:** Notice `createNotice(title, dateButtonName)` wraps the 4 micro-clicks into one clean reusable action, keeping the `.spec.js` readable.
- **Toast locator pattern:** `[data-sonner-toast] [data-title]` matches shadcn/Sonner notification toasts reliably.

#### 3. Phase C & D: Clean `.spec.js`, Validate & Run

```javascript
// tests/Regression/notice.spec.js
import {test} from "../../fixtures/baseFixture.js";
import {NoticePage} from "../../pages/noticePage.js";
import {tagUtils} from "../../utils/tagUtils.js";

test(
  "TC-NTC-001 Create new notice with dynamic title and configured date",
  {tag: [tagUtils.SMOKE]},
  async ({loggedInPage}) => {
    const noticePage = new NoticePage(loggedInPage);
    const uniqueTitle = `Notice_${Date.now()}`;

    await noticePage.createNotice(uniqueTitle);
    await noticePage.expectNoticeSaved();
  },
);
```

> **Tip:** **Test Independence Principle:** Using `` `Notice_${Date.now()}` `` guarantees that running this test 10 times in a row (or simultaneously across dev & QA) never collides with an existing notice title from the previous run!

```bash
cd Testsuite
npx eslint pages/noticePage.js tests/Regression/notice.spec.js
npx playwright test --list tests/Regression/notice.spec.js
npx playwright test tests/Regression/notice.spec.js --headed
npm run report:custom
```

#### 4. Raw Codegen vs Clean Framework Code

| Raw Codegen Output                          | Clean Framework Code (`Testsuite` Style)                       |
| ------------------------------------------- | -------------------------------------------------------------- |
| Hardcoded login steps in every file         | Handled once in `fixtures/baseFixture.js` (`{ loggedInPage }`) |
| Hardcoded `'Tuesday, December 1st,'`        | Reads `config.dateButton` via `utils/dateSelect.js`            |
| Raw `.click()` without visibility wait      | Uses `BasePage.click()` → `WaitUtils.smartClick()`             |
| Duplicate `'Exam Schedule'` fails on run #2 | Dynamic `` `Notice_${Date.now()}` `` or `faker`                |
| No `expect(...)` validation                 | Ends with `expect(...)` check on toast or table row            |

#### VS Code Explorer Highlight for This Step

```text
pages/
  BasePage.js  # inherited click/fill/wait
  noticePage.js  # refactored codegen POM
tests/Regression/notice.spec.js  # @smoke spec + expectNoticeSaved
utils/dateSelect.js  # config.dateButton
```

---

### Step 12: Playwright Framework Interview Q&A

> **मुलाखतीसाठी महत्त्वाचे प्रश्न आणि उत्तरे (English + Marathi)**

#### Quick Notes (English & Marathi)

- **Explain with real files:** Always reference real examples from Testsuite: BasePage, baseFixture.js, InputOTP, CustomHTMLReporter.
- **Know why, not just what:** Interviewers ask why workers: 1, why storageState, and why pressSequentially() over .fill().
- **Practice 60s pitch:** Walk through .env → baseFixture → POM → spec → globalTeardown clearly in under a minute.

#### 1. POM, `BasePage` & Lazy Locators — _POM वरील मुलाखतीचे प्रश्न_

- **Q1: Why do you use Page Object Model (POM) in Playwright?**

POM separates business steps in `.spec.js` from UI selectors in `pages/`. When a button label like _"Submit form and continue"_ changes, we update 1 line in `admissionPage.js` instead of every department spec.

— _मराठीत: बटणाचे नाव बदलल्यास फक्त `pages/` मधील १ ओळ बदलावी लागते, सर्व टेस्ट फाइल्स बदलाव्या लागत नाहीत._

- **Q2: Why do Playwright locators in `constructor(page)` not throw _StaleElementReferenceException_?**

Playwright `Locator` objects are **lazy** — storing `this.dteAppNumberInput = page.getByRole(...)` does not query the DOM immediately; it re-evaluates fresh on every `.click()`, `.fill()`, or `expect()`.

- **Q3: Why create `BasePage.js`?**

`BasePage` centralizes common wrappers (`click`, `fill`, `waitForVisible`, `pause`) routed through `WaitUtils` so subclasses like `LoginPage` stay clean and consistent.

> **Tip:** **Pro Follow-up Tip:** Mention Playwright's locator priority: `getByRole()` & `getByLabel()` first, keeping brittle XPaths as a last resort.

#### 2. Custom Fixtures (`baseFixture.js`) & `storageState`

- **Q4: What is a Playwright Fixture and how does `await use(...)` work?**

Think of `await use()` as a setup/teardown boundary inside `test.extend(...)`: code **above** runs before the test (logging start, attaching network interceptor, restoring auth), and code **below** runs after the test finishes (logging pass/fail duration and attaching `execution.log`).

- **Q5: How do you handle authentication efficiently across 50 tests?**

Our `loggedInPage` fixture saves cookies and `localStorage` via `context.storageState({ path: '.auth/session.json' })` and reuses that state if younger than 2 hours — restoring `localStorage` JWT tokens via `context.addInitScript()` and verifying it doesn't redirect back to `/login`.

- **Q6: When should a test use `{ page }` instead of `{ loggedInPage }`?**

When testing negative login cases (invalid credentials in `login.spec.js`) where the browser must start logged out.

> **Tip:** **Marathi Summary:** `baseFixture.js` मधील `loggedInPage` मुळे ५० टेस्टसाठी ५० वेळा लॉगिन करावे लागत नाही — सेशन २ तासांसाठी सेव्ह राहते.

#### 3. Smart Waits, `InputOTP` & Dynamic Data

- **Q7: Why avoid `page.waitForTimeout()` and how does `WaitUtils` help?**

Fixed sleeps slow tests down and still flake on slow networks. Playwright auto-waits for actionability, and `WaitUtils.smartClick` / `smartFill` explicitly wait for visibility, scroll into view, and respect `FAST_MODE=true` without crashing if a tab closes.

- **Q8: Why did you use `pressSequentially()` instead of `.fill()` for OTP?**

React `shadcn/ui InputOTP` listens for individual keyboard `keydown` events per digit. `.fill('123456')` sets the value directly and leaves _Verify OTP_ disabled, whereas `otpInput.pressSequentially(otp, { delay: 100 })` simulates real typing.

- **Q9: How do you handle dynamic month changes & 40-loop uniqueness?**

Calendar day labels come from `DATE_BUTTON` in `.env` via `utils/dateSelect.js` (with `allowAnyWeekday` fallback for past DOB years). Student records come from `dataGenerator.js` using `fakerEN_IN` + `Date.now()` timestamps + strict PAN regex.

#### 4. Assertions, Reporters & Real-World Debugging

- **Q10: Why set `workers: 1` in `playwright.config.js` for ERP flows?**

Start-to-End ERP modules share sequential dependencies (Program → Faculty → Courses → Admission) and shared admin accounts; running sequentially with `workers: 1` avoids race conditions and data collisions.

- **Q11: What is the difference between `expect()` and `expect.soft()`?**

`expect()` fails and stops the test immediately on mismatch; `expect.soft()` records the failure and continues checking remaining assertions so you see all broken fields in one run.

- **Q12: Walk through how you debug a failed admission loop.**

1. Read the first `Error:` line in `reports/logs/error.log` for the exact locator & file line. 2) Open `reports/custom/index.html` (`npm run report:custom`) to inspect the failure screenshot & video. 3) Reproduce fast with `$env:LOOP_COUNT="1"; $env:WAIT_ON_FAILURE="true"` and `--headed` or `--debug`.

#### 5. Scenario-Based Troubleshooting Questions — _प्रत्यक्ष परिस्थितीवरील प्रश्न_

- **Scenario 1: You click Submit and the page spins forever without crashing. How do you find the root cause?**

Enable `ENABLE_NETWORK_INTERCEPTOR=true` (or open the Playwright Trace Network tab) to see if an API call returned `400`/`500` silently without rendering a UI error message.

- **Scenario 2: All tests passed last week, then suddenly fail on the 1st of the new month at the Date Picker. Why?**

React DayPicker uses full weekday + month aria-labels (e.g., `"Tuesday, December 1st,"`). We update `DATE_BUTTON` once in `.env`, and `dateSelect.js` updates every spec automatically.

- **Scenario 3: `waitForLoadState('networkidle')` hangs for 20 seconds on a page that already looks loaded. How did you fix it?**

In `WaitUtils.waitForPageLoad`, we wait for `domcontentloaded` first and cap `networkidle` at `2000ms` with `.catch(() => {})` so background analytics sockets never block execution.

#### 6. Your 60-Second Architecture Pitch — _मुलाखतीतील १ मिनिटाचे उत्तर_

When an interviewer says _"Tell me about the Playwright automation framework you built"_, deliver these 4 crisp points:

1. **Centralized Multi-Env Config:** _"We manage dev/qa URLs, credentials, OTP bypass, monthly date buttons, and loop counts cleanly in `.env` validated through `config/env.js`."_
2. **Custom Fixtures & Fast Auth:** _"We extend Playwright's `test` in `baseFixture.js` to cache cookies + localStorage tokens in `.auth/session.json` for 2 hours, attach network interceptors, and log execution times."_
3. **Scalable POM & Faker Data:** _"Every screen inherits shared smart waits from `BasePage` via `WaitUtils`, and `dataGenerator.js` uses `fakerEN_IN` + timestamps so 40-student admission loops run with zero collisions across multiple departments."_
4. **Observability & Quality Gates:** _"ESLint + `playwright-plugin` block `test.only`, `CustomHTMLReporter` + Allure capture screenshots/videos/logs, and `globalTeardown.js` prunes stale reports automatically."_

> **Tip:** **Marathi Confidence Booster:** वरील ४ मुद्दे तुमच्या खऱ्या प्रोजेक्ट कोडशी जोडलेले आहेत — मुलाखतीत कोणताही प्रश्न विचारल्यास थेट फाइलचे नाव (`baseFixture.js`, `WaitUtils.js`, `admissionPage.js`) सांगून उत्तर द्या!

#### VS Code Explorer Highlight for This Step

```text
fixtures/baseFixture.js  # await use() + .auth/session.json
pages/BasePage.js  # POM + lazy locators
reports/custom/index.html  # screenshots + videos + traces
utils/dataGenerator.js  # fakerEN_IN + Date.now()
utils/networkInterceptor.js  # silent 4xx/5xx API debug
utils/WaitUtils.js  # smartClick + FAST_MODE
.env -> fixtures -> POM -> reports  # 60s architecture summary
```

---

### 12-Step Framework Short Revision & Starter Blueprint

> **संपूर्ण १२ पायऱ्यांची झटपट उजळणी, ५ फाईल्सचा साचा आणि MP3 ऑडिओ**

![Short 5-File Playwright Starter Framework Blueprint](frontend/assets/images/short-5-file-framework.svg)

#### Quick Notes (English & Marathi)

- **Use the 5-file starter:** New small projects only need .env, playwright.config.js, baseFixture.js, loginPage.js, and sample.spec.js.
- **4 daily commands:** Run eslint -> --list -> --headed -> npm run report:custom before every commit.
- **Listen on the go:** Play step MP3 voice + ambient BG music directly above, or download revision-mix.mp3.

#### 1. 12-Step Framework Short Revision — _English + Marathi_

| #   | Step                | Key File(s) in `Testsuite/`                                      | 1-Line Summary (English & Marathi)                                                                                                                                                        |
| --- | ------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Project**         | `package.json`, `playwright.config.js`, `.gitignore`             | `npm init playwright@latest` creates the runner (`testDir: './tests'`, `workers: 1`, `timeout: 600_000`). — _प्रोजेक्ट आणि Playwright सेटिंग तयार करणे._                                  |
| 2   | **.env & config**   | `.env`, `env.js`, `config.js`                                    | Stores `DEV_URL`, credentials, `STATIC_OTP`, `DATE_BUTTON`, `LOOP_COUNT` in one place. — _URL, पासवर्ड, OTP, तारीख व लूप काउंट एकाच ठिकाणी ठेवणे._                                        |
| 3   | **Utils**           | `WaitUtils.js`, `dataGenerator.js`, `dateSelect.js`, `Logger.js` | Reusable helpers: smart clicks/waits, unique Faker data, calendar locators, console + file logs. — _पुन्हा वापरता येणारे मदतनीस (वेट, युनिक डेटा, तारीख, लॉग्स)._                         |
| 4   | **Fixtures**        | `baseFixture.js`                                                 | Auto-login via `loggedInPage` (reuses `.auth/session.json` < 2h), auto-logs start/end via `await use(...)`. — _प्रत्येक टेस्ट आधी आपोआप लॉगिन आणि सेशन सेव्ह करणे._                       |
| 5   | **Pages (POM)**     | `BasePage.js`, `loginPage.js`, `admissionPage.js`                | Keeps locators and UI steps (`fillStep1..6`, `enterAndVerifyOtp`, `submitApplication`) out of tests. — _वेबपेजचे लोकेटर्स आणि अॅक्शन्स वेगळ्या क्लासमध्ये ठेवणे._                         |
| 6   | **First Test**      | `final_generalUG_loopadmission.spec.js`, `mechanicalData.js`     | Loops `LOOP_COUNT` times: generates data → fills Steps 1–10 → verifies → registers with `CleanupManager`. — _पूर्ण अ‍ॅडमिशन फ्लो लूपमध्ये चालवणारी मुख्य टेस्ट फाइल._                     |
| 7   | **Reports & Debug** | `CustomHTMLReporter.js`, `globalTeardown.js`                     | Outputs `reports/custom/index.html`, `reports/results/`, `allure-results/`, `reports/logs/`, purges old files. — _रिपोर्ट्स, स्क्रीनशॉट्स, व्हिडिओ, लॉग्स आणि जुन्या फाइल्स साफ करणे._    |
| 8   | **Scale & CI/CD**   | `eslint.config.mjs`, `playwright.yml`                            | Reuse same POM across departments, guard code with `eslint`, run CI on Git push/PR. — _इतर विभागांसाठी पुन्हा वापर, ESLint तपासणी आणि GitHub Actions._                                    |
| 9   | **Advanced**        | `tagUtils.js`, `networkInterceptor.js`                           | Tag tests (`--grep "@sanity"`), monitor live API calls, bulk Excel CAP upload, `--ui` mode. — _टॅग्स, API मॉनिटरिंग, Excel बल्क अपलोड आणि UI मोड._                                        |
| 10  | **Capstone**        | `VerificationUtils.js`                                           | Add `expect(...)` / `expect.soft(...)` checks, validate with `eslint` & `--list`, run `LOOP_COUNT=1 --headed`. — _expect तपासणी जोडून १ लूपमध्ये टेस्ट पक्की करणे._                       |
| 11  | **Codegen**         | `npx playwright codegen <url>`                                   | Record raw locators fast, then clean them into a POM class + spec. — _रिकॉर्डरने लोकेटर्स काढून स्वच्छ POM मध्ये रूपांतर करणे._                                                           |
| 12  | **Interview Q&A**   | Full `Testsuite/` architecture                                   | Explain POM, `.auth/session.json`, `expect` vs `expect.soft`, `WaitUtils`, `pressSequentially`, & `DATE_BUTTON`. — _इंटरव्ह्यूमध्ये तुमचे पूर्ण फ्रेमवर्क आत्मविश्वासाने समजावून सांगणे._ |

#### 2. Short 5-File Framework Architecture & Complete Code — _कोणत्याही नवीन प्रोजेक्टसाठी शॉर्ट साचा_

If you ever start a small, clean Playwright framework from zero, here is the complete working code for all **5 files**:

```javascript
ShortFramework/
├── fixtures/baseFixture.js # Auto-login fixture -> gives { loggedInPage }
├── pages/loginPage.js      # Locators + login() method (POM)
├── tests/sample.spec.js    # test('...', async ({ loggedInPage }) => { ... expect(...) })
├── .env                    # URL, EMAIL, PASSWORD, DATE_BUTTON
└── playwright.config.js    # testDir: './tests', screenshots/video on failure, HTML reporter
```

##### 1. `.env`

```ini
BASE_URL=https://demo-erp.example.com/login
EMAIL=demo.admin@example.com
PASSWORD="DemoAdmin@123"
DATE_BUTTON="Tuesday, December 1st,"
```

##### 2. `playwright.config.js`

```javascript
const {defineConfig} = require("@playwright/test");
require("dotenv").config({quiet: true});

module.exports = defineConfig({
  testDir: "./tests",
  testMatch: ["**/*.spec.js"],
  timeout: 60_000,
  expect: {timeout: 6_000},
  workers: 1,
  reporter: [
    ["list"],
    ["html", {open: "never", outputFolder: "reports/results"}],
  ],
  use: {
    baseURL: process.env.BASE_URL,
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    launchOptions: {slowMo: 500},
  },
});
```

##### 3. `pages/loginPage.js`

```javascript
export class LoginPage {
  constructor(page) {
    this.page = page;
    this.emailInput = page.getByRole("textbox", {name: "Email"});
    this.passwordInput = page.getByRole("textbox", {name: "Password"});
    this.loginBtn = page.getByRole("button", {name: "Login", exact: true});
  }
  async login(url, email, password) {
    await this.page.goto(url);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginBtn.click();
    await this.page.waitForLoadState("networkidle");
  }
}
```

##### 4. `fixtures/baseFixture.js`

```javascript
import {test as base, expect} from "@playwright/test";
import {LoginPage} from "../pages/loginPage.js";

export const test = base.extend({
  loggedInPage: async ({page}, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.login(
      process.env.BASE_URL,
      process.env.EMAIL,
      process.env.PASSWORD,
    );
    await use(page); // Test runs here already logged in!
  },
});
export {expect};
```

##### 5. `tests/sample.spec.js`

```javascript
import {test, expect} from "../fixtures/baseFixture.js";

test("Verify user lands on dashboard after login", async ({loggedInPage}) => {
  await expect(loggedInPage).not.toHaveURL(/\/login/i);
  await expect(loggedInPage.locator("aside, header").first()).toBeVisible();
});
```

```bash
npx playwright test tests/sample.spec.js --headed
```

##### Flow in 1 Glance — _एका नजरेत फ्लो_

```text
.env ──▶ playwright.config.js ──▶ fixtures/baseFixture.js (Auto Login)
                                         │
                                         ▼
tests/*.spec.js ──calls──▶ pages/*.js (Locators & Actions) ──outputs──▶ reports/ (HTML + Screenshots + Logs)
```

#### 3. 4 Essential Commands — _दररोज लागणाऱ्या ४ कमांड्स_

```bash
npx eslint <file.spec.js>                        # 1. Syntax & rule check
npx playwright test --list                       # 2. Verify test discovery
npx playwright test <file.spec.js> --headed      # 3. Run with visible browser
npm run report:custom                            # 4. Open HTML report
```

> **Tip:** **Quick Daily Routine:** Always run `eslint` and `--list` first (takes 2 seconds), verify one loop with `--headed`, and review `reports/custom/index.html`.

#### 4. MP3 Voice Narration & Background Music — _MP3 व्हॉइस आणि पार्श्वसंगीत_

Use the audio bar right above the section pills to play any step's synthesized **MP3 voice narration** together with the looping **ambient background music** (with independent volume control), or download the pre-mixed MP3 tracks directly:

- **Combined Revision Voice + Background Music Mix:** [Download revision-mix.mp3](frontend/assets/audio/revision-mix.mp3)
- **Step 13 Revision Voice Only:** [Download step-13.mp3](frontend/assets/audio/step-13.mp3)
- **Ambient Background Music Loop Only:** [Download bg-music.mp3](frontend/assets/audio/bg-music.mp3)

> **Audio File:** [revision-mix.mp3](frontend/assets/audio/revision-mix.mp3) (playable directly inside the QARP web UI audio bar)

#### VS Code Explorer Highlight for This Step

```text
frontend/assets/audio/
  bg-music.mp3  # 24s looping ambient pad
  revision-mix.mp3  # voice + ambient music mix
  step-1.mp3 .. step-13.mp3  # per-step MP3 voice tracks
ShortFramework/  # 5-file starter blueprint
12-Step Summary Table  # all 12 steps at a glance
Daily Commands  # eslint, --list, --headed, report
```

---

Syntax checker (ESLint) for this Playwright QA Framework In JavaScript/Playwright projects, syntax and code-rule checking uses ESLint:

bash
npm install -D eslint @eslint/js globals
npx eslint .

(Quick built-in Node syntax check without installing anything: node --check <file.js>)

Syntax highlighting (NPM / VS Code)

Web/React syntax highlighter package: npm install react-syntax-highlighter (or syntax / syntax-parser)
VS Code extension: Open Extensions (Ctrl+Shift+X) and search Syntax Highlighter

Python libraries (SynaptIX / Synaptrix / Synnax)

bash
pip install synaptix

(or pip install synaptrix / pip install synnax)

Installing your new QARP Playwright Framework package (@qarp/playwright-qa-framework) If you meant installing the framework we just built into another project:

bash
npm install @qarp/playwright-qa-framework
npm install -D @playwright/test
npx @qarp/playwright-qa-framework init
