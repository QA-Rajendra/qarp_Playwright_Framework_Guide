const { codeBlock, tipBox } = require('./stepHelpers');

module.exports = [
  {
    id: 'step-1',
    tab: '1 Project',
    h: 'Step 1: Create a New Playwright Project',
    sub: 'नवीन Playwright प्रोजेक्ट तयार करणे',
    notes: [
      ['Run inside Testsuite/', 'playwright.config.js and path.resolve("data/...") are relative to Testsuite/.'],
      ['Never commit .env', 'Keep real DEV_EMAIL, DEV_PASSWORD, and STATIC_OTP out of Git; share .env.example.'],
      ['Keep workers: 1', 'ERP flows run sequentially (Program → Faculty → Courses → Admission) to avoid race conditions.'],
    ],
    S: [
      {
        t: '1. Prerequisites',
        m: 'सुरुवातीला काय इंस्टॉल असावे?',
        d: 'Verify Node.js (LTS) and npm in your terminal, and open VS Code for editing tests.',
        L: [
          ['c', 'node -v'],
          ['o', 'v22.11.0'],
          ['c', 'npm -v'],
          ['o', '10.9.0'],
        ],
        T: 0,
      },
      {
        t: '2. Create Folder & Run Playwright Init',
        m: 'प्रोजेक्ट तयार करण्याच्या कमांड्स',
        d: 'Open VS Code terminal (Ctrl + ~) and create the project folder, then answer the Playwright setup prompts.',
        L: [
          ['c', 'mkdir MyPlaywrightProject'],
          ['c', 'cd MyPlaywrightProject'],
          ['c', 'npm init playwright@latest'],
          ['o', '? Do you want to use TypeScript or JavaScript? -> JavaScript'],
          ['o', '? Where to put your end-to-end tests? -> tests'],
          ['o', '? Add a GitHub Actions workflow? -> false'],
          ['o', '? Install Playwright browsers? -> true'],
          ['g', 'Done. Chromium, Firefox, WebKit installed.'],
        ],
        T: 2,
      },
      {
        t: '3. Install Extra Framework Packages',
        m: 'प्रोजेक्टसाठी लागणारे अतिरिक्त पॅकेजेस',
        d: 'Install dotenv and Faker as runtime dependencies, plus Allure and ESLint Playwright rules as dev dependencies.',
        L: [
          ['c', 'npm install dotenv @faker-js/faker'],
          ['c', 'npm install -D allure-playwright eslint eslint-plugin-playwright'],
          ['g', 'added 214 packages'],
        ],
        T: 3,
      },
      {
        t: '4. Create Core Project Folders',
        m: 'मुख्य फोल्डर्स तयार करणे',
        d: 'Create clean separation folders matching Testsuite/: config, data, fixtures, pages, reports, test-results, utils.',
        L: [
          ['c', 'mkdir config, data, fixtures, pages, reports, test-results, utils -Force'],
          ['g', '7 core framework folders created'],
        ],
        T: 4,
      },
      {
        t: '5A & 5C. package.json and .gitignore',
        m: 'package.json (शॉर्टकट कमांड्स) आणि .gitignore (सुरक्षा)',
        d: 'Define npm scripts for quick test/lint commands and ensure .env, node_modules, and reports stay out of Git.',
        L: [
          ['c', 'npm run validate'],
          ['o', '> eslint config fixtures pages utils playwright.config.js'],
          ['o', '> playwright test --list'],
          ['g', 'package.json scripts & .gitignore configured'],
        ],
        T: 4,
      },
      {
        t: '5B. playwright.config.js (Master Brain)',
        m: 'playwright.config.js — Playwright चा मेंदू',
        d: 'Configure testDir, workers: 1, 10-minute timeout for 40-loop admission, baseURL from .env, video, and slowMo.',
        L: [
          ['o', "testDir: './tests', testMatch: ['**/*.spec.js']"],
          ['o', "globalTeardown: './utils/globalTeardown.js'"],
          ['o', 'workers: 1, timeout: 600_000, expect: { timeout: 6_000 }'],
          ['o', "screenshot: 'only-on-failure', slowMo: 1000"],
          ['g', 'playwright.config.js ready'],
        ],
        T: 4,
      },
      {
        t: '6. First Verification & Best Practices',
        m: 'प्रोजेक्ट बरोबर तयार झाला का ते तपासणे आणि महत्त्वाच्या सूचना',
        d: 'Run playwright test --list inside Testsuite/ to verify discovery without launching a browser.',
        L: [
          ['c', 'cd Testsuite'],
          ['c', 'npx playwright test --list'],
          ['o', 'Listing tests:'],
          ['o', '  [chromium] › tests/1_loginPage/login.spec.js'],
          ['g', 'Step 1 complete! Ready for Step 2 (.env & config/env.js)'],
        ],
        T: 5,
      },
    ],
    DX: [
      `<h3>1. Prerequisites <span class="mr">(सुरुवातीला काय इंस्टॉल असावे?)</span></h3>
      <p>Before creating the project, verify your environment tools:</p>
      <ul>
        <li><b>Node.js (LTS version — even numbers like v20/v22):</b> Runs JavaScript outside the browser and bundles both <code>npm</code> (package installer) and <code>npx</code> (command runner that executes local binaries like Playwright without global install conflicts).</li>
        <li><b>VS Code:</b> Code editor where you inspect test specs, edit Page Objects, and open the integrated terminal (<code>Ctrl + ~</code>). Recommended extensions: <i>Playwright Test for VSCode</i> &amp; <i>ESLint</i>.</li>
      </ul>
      <p class="mr">तुमच्या कॉम्प्युटरवर Node.js (LTS) आणि VS Code इंस्टॉल असणे आवश्यक आहे. टर्मिनलमध्ये <code>node -v</code> आणि <code>npm -v</code> टाईप करून चेक करा.</p>
      ${codeBlock('node -v\nnpm -v')}
      ${tipBox('Why npx instead of global install', '<code>npx playwright test</code> always runs the exact Playwright version pinned in this project\'s <code>package.json</code>, so two different projects never clash.')}`,

      `<h3>2. Commands to Create the Project <span class="mr">(प्रोजेक्ट तयार करण्याच्या कमांड्स)</span></h3>
      <p>Open VS Code Terminal (<code>Ctrl + ~</code>) and run these commands step by step:</p>
      ${codeBlock('# 1. Create a new folder for your project (just like your "Testsuite" folder)\nmkdir MyPlaywrightProject\n# 2. Go inside that folder\ncd MyPlaywrightProject\n# 3. Initialize a brand-new Playwright project\nnpm init playwright@latest')}
      <h4>Questions Playwright Asks During <code>npm init playwright@latest</code></h4>
      <table>
        <tr><th>Question on Screen</th><th>Recommended Answer</th><th>का? (Why?)</th></tr>
        <tr><td>Do you want to use TypeScript or JavaScript?</td><td><b>JavaScript</b></td><td>Your Testsuite project uses JavaScript (<code>.js</code>, <code>.spec.js</code>).</td></tr>
        <tr><td>Where to put your end-to-end tests?</td><td><b>tests</b></td><td>Creates the <code>tests/</code> folder (matches <code>testDir: './tests'</code>).</td></tr>
        <tr><td>Add a GitHub Actions workflow?</td><td><b>false</b> (or true if using CI)</td><td>Optional CI file in <code>.github/</code>.</td></tr>
        <tr><td>Install Playwright browsers?</td><td><b>true</b></td><td>Downloads Chromium, Firefox, WebKit browser binaries into local cache (<code>%USERPROFILE%\\AppData\\Local\\ms-playwright</code>).</td></tr>
      </table>
      ${tipBox('Under the hood', 'Playwright bundles its own patched Chromium/Firefox/WebKit builds rather than relying on your personal Chrome version, which prevents browser auto-updates from randomly breaking tests.')}
      <p class="mr">वर दिलेल्या कमांड्स चालवल्यावर Playwright तुम्हाला काही प्रश्न विचारतो — त्यात JavaScript आणि tests फोल्डर निवडा, आणि ब्राउझर इंस्टॉल होऊ द्या.</p>`,

      `<h3>3. Install Extra Framework Packages <span class="mr">(प्रोजेक्टसाठी लागणारे अतिरिक्त पॅकेजेस)</span></h3>
      <p>After Playwright initializes, install the same helper libraries used in your <code>package.json</code>:</p>
      ${codeBlock('# Runtime dependencies: .env loader + fake Indian data generator\nnpm install dotenv @faker-js/faker\n# Dev dependencies: Allure reports + ESLint code checker\nnpm install -D allure-playwright eslint eslint-plugin-playwright')}
      <table>
        <tr><th>Package</th><th>Section in <code>package.json</code></th><th>Exact Responsibility</th></tr>
        <tr><td><code>dotenv</code></td><td><code>dependencies</code></td><td>Reads URLs, passwords, <code>STATIC_OTP</code>, <code>DATE_BUTTON</code>, <code>LOOP_COUNT</code> from <code>.env</code> into <code>process.env</code>.</td></tr>
        <tr><td><code>@faker-js/faker</code></td><td><code>dependencies</code></td><td>Generates unique Indian student names, mobile numbers, emails (used in <code>dataGenerator.js</code>).</td></tr>
        <tr><td><code>allure-playwright</code></td><td><code>devDependencies</code></td><td>Writes structured Allure JSON test results &amp; failure attachments to <code>reports/allure-results</code>.</td></tr>
        <tr><td><code>eslint</code> + plugin</td><td><code>devDependencies</code></td><td>Catches undefined variables, unused imports, or accidental <code>test.only</code> before you waste time running tests.</td></tr>
      </table>
      ${tipBox('Dependencies vs DevDependencies', 'Packages installed with <code>-D</code> (devDependencies) are developer/CI tooling (linters, reporters, test runner), while runtime helper libraries live under <code>dependencies</code>.')}`,

      `<h3>4. Create the Core Project Folders <span class="mr">(मुख्य फोल्डर्स तयार करणे)</span></h3>
      <p>Inside your new project root, create clean separation-of-concerns folders:</p>
      ${codeBlock('mkdir config, data, fixtures, pages, reports, test-results, utils -Force')}
      <table>
        <tr><th>Folder (A–Z)</th><th>Role (English &amp; Marathi)</th></tr>
        <tr><td><code>config/</code></td><td>Reads <code>.env</code> (<code>env.js</code>) — <span class="mr">पर्यावरण सेटिंग्ज</span></td></tr>
        <tr><td><code>data/</code></td><td>Upload files (<code>.pdf</code>, <code>.png</code>, <code>.xlsx</code>) — <span class="mr">अपलोड करायच्या फाईल्स</span></td></tr>
        <tr><td><code>fixtures/</code></td><td>Auto-login &amp; logger setup (<code>baseFixture.js</code>) — <span class="mr">टेस्ट आधीचा सेटअप</span></td></tr>
        <tr><td><code>pages/</code></td><td>Page Object Model classes (<code>LoginPage</code>, <code>AdmissionPage</code>) — <span class="mr">पेज लोकेटर्स आणि अॅक्शन्स</span></td></tr>
        <tr><td><code>reports/</code></td><td>HTML reports, screenshots, videos, logs (<code>reports/logs/</code>) — <span class="mr">रिपोर्ट्स व लॉग्स</span></td></tr>
        <tr><td><code>tests/</code></td><td>All <code>.spec.js</code> test scripts (Playwright searches only here) — <span class="mr">सर्व टेस्ट स्क्रिप्ट्स</span></td></tr>
        <tr><td><code>utils/</code></td><td>Wait helpers, Faker data, Logger, Cleanup, Reporters — <span class="mr">मदतनीस साधने</span></td></tr>
      </table>
      ${tipBox('Why strict folder separation matters', 'Never place helper utilities or Page Objects inside <code>tests/</code> without filtering; otherwise Playwright may try to scan them during discovery, and tests become tangled.')}`,

      `<h3>5A. <code>package.json</code> &amp; 5C. <code>.gitignore</code> <span class="mr">(प्रोजेक्ट ओळख आणि सुरक्षा)</span></h3>
      ${codeBlock(`{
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
}`)}
      <ul>
        <li><code>"type": "commonjs"</code> → Tells Node that <code>.js</code> files default to <code>require()</code>/<code>module.exports</code>, matching <code>playwright.config.js</code> and <code>config/env.js</code>.</li>
        <li><code>"scripts"</code> → Lets you type short commands like <code>npm run validate</code> (chaining ESLint + test discovery) instead of memorizing long flags.</li>
      </ul>
      <h4>5C. <code>.gitignore</code> (Protect Secrets &amp; Skip Heavy Generated Folders)</h4>
      ${codeBlock('.env\nnode_modules/\ntest-results/\n.auth/\nreports/\nallure-results/')}
      <p><b>Why:</b> Never push <code>.env</code> (passwords/OTPs), <code>.auth/</code> (active session tokens), or <code>node_modules/</code> (thousands of library files recreated by <code>npm install</code>) to Git / Azure DevOps.</p>`,

      `<h3>5B. <code>playwright.config.js</code> <span class="mr">(Master Brain of Playwright)</span></h3>
      ${codeBlock(`const { defineConfig } = require('@playwright/test');
const path = require('path');
const dotenv = require('dotenv');
const envConfig = require('./config/env');
dotenv.config({ path: path.resolve(__dirname, '.env'), quiet: true });
const reportDir = path.resolve(__dirname, 'reports');
module.exports = defineConfig({
  testDir: './tests',                  // Where Playwright searches for tests
  testMatch: ['**/*.spec.js'],         // Only files ending with .spec.js are treated as tests
  globalTeardown: './utils/globalTeardown.js', // Runs once after ALL tests finish
  outputDir: path.join(reportDir, 'failure'),
  fullyParallel: false,
  workers: 1,                          // Run 1 test at a time (safe for shared ERP login/data)
  timeout: 600_000,                    // 10 min max per test (needed for 40-loop admission)
  expect: { timeout: 6_000 },          // Assertions wait up to 6 seconds
  use: {
    baseURL: envConfig.baseURL,        // Base URL loaded from .env
    ignoreHTTPSErrors: true,
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',     // Auto screenshot when a test fails
    video: process.env.VIDEO_MODE || envConfig.videoMode || 'retain-on-failure',
    viewport: null,                    // Uses full maximized browser window
    launchOptions: {
      slowMo: 1000,                    // 1s delay between actions so you can watch live
    },
  },
  projects: [
    {
      name: 'chromium',
      use: {
        viewport: null,
        launchOptions: {
          args: ['--start-maximized', '--mute-audio'],
        },
      },
    },
  ],
});`)}
      <h4>How Playwright Timeouts Layer Together</h4>
      <table>
        <tr><th>Setting</th><th>Value</th><th>What It Limits</th></tr>
        <tr><td><code>timeout</code></td><td><code>600_000</code> (10 min)</td><td>Maximum total duration of one entire <code>test(...)</code> (crucial for 40-student loops).</td></tr>
        <tr><td><code>navigationTimeout</code></td><td><code>20_000</code> (20 sec)</td><td>Max wait for <code>page.goto()</code> or page redirects.</td></tr>
        <tr><td><code>actionTimeout</code></td><td><code>10_000</code> (10 sec)</td><td>Max wait for a single <code>.click()</code> or <code>.fill()</code> to find an actionable element.</td></tr>
        <tr><td><code>expect.timeout</code></td><td><code>6_000</code> (6 sec)</td><td>How long <code>await expect(locator).toBeVisible()</code> retries before failing.</td></tr>
      </table>
      <h4>मराठीत महत्त्वाचे मुद्दे:</h4>
      <ul>
        <li class="mr"><code>testDir: './tests'</code> आणि <code>testMatch: ['**/*.spec.js']</code> मुळे Playwright फक्त <code>tests/</code> मधल्या <code>.spec.js</code> फाईल्स चालवतो.</li>
        <li class="mr"><code>workers: 1</code> मुळे एका वेळी एकच टेस्ट चालते (ERP सारख्या प्रोजेक्टमध्ये डेटा मिक्स होऊ नये म्हणून).</li>
        <li class="mr"><code>ignoreHTTPSErrors: true</code> मुळे staging/dev सर्व्हरवर SSL सर्टिफिकेट एरर येत नाही, आणि <code>viewport: null</code> + <code>--start-maximized</code> मुळे पूर्ण स्क्रीन उघडते.</li>
      </ul>`,

      `<h3>6. First Verification Test &amp; Suggestions <span class="mr">(तपासणी आणि महत्त्वाच्या सूचना)</span></h3>
      <p>Run this command inside <code>Testsuite/</code> (it parses config and lists discovered tests without opening a browser):</p>
      ${codeBlock('npx playwright test --list')}
      <p>If Playwright prints your test list without setup errors, Step 1 is 100% complete!</p>
      <h4>My Suggestions for Step 1 <span class="mr">(माझ्या महत्त्वाच्या सूचना)</span></h4>
      <ul>
        <li><b>Always run commands from inside <code>Testsuite/</code> (<code>cd Testsuite</code>):</b> <code>playwright.config.js</code> and <code>path.resolve('data/...')</code> look relative to <code>Testsuite/</code>. Running from the parent folder causes <code>ENOENT</code> file-not-found errors.</li>
        <li><b>Never commit <code>.env</code>:</b> Keep credentials (<code>DEV_EMAIL</code>, <code>DEV_PASSWORD</code>, <code>STATIC_OTP</code>) in <code>.env</code> and share a template <code>.env.example</code> without real passwords.</li>
        <li><b>Keep <code>workers: 1</code> while learning &amp; running StartToEnd flows:</b> ERP tests depend on sequential order (Program → Faculty → Courses → Admission).</li>
        <li><b>Keep <code>SLOWMO=500</code> or <code>1000</code> while debugging, <code>SLOWMO=0</code> for fast CI runs.</b></li>
      </ul>
      ${tipBox('Next Step', 'Move to <b>Step 2</b> to create <code>.env</code> and <code>config/env.js</code> so URLs, OTPs, dates, and loop counts are controlled from one place.')}`,
    ],
    TR: [
      [0, 'Testsuite/', 0, 'प्रोजेक्ट रूट'],
      [4, 'config/', 1, 'env.js'],
      [4, 'data/', 1, 'अपलोड फाईल्स (.pdf/.png)'],
      [4, 'fixtures/', 1, 'baseFixture.js'],
      [3, 'node_modules/', 1, 'dependencies'],
      [4, 'pages/', 1, 'Page Objects'],
      [4, 'reports/', 1, 'HTML, Allure, logs'],
      [4, 'test-results/', 1, 'cleanup manifest'],
      [1, 'tests/', 1, 'सर्व टेस्ट स्क्रिप्ट्स'],
      [4, 'utils/', 1, 'WaitUtils, Logger, Faker'],
      [5, '.gitignore', 1, '.env लपवा'],
      [2, 'package.json', 1, 'पॅकेजेस आणि कमांड्स'],
      [2, 'playwright.config.js', 1, 'Playwright चा मेंदू'],
    ],
  },
  {
    id: 'step-2',
    tab: '2 .env & config',
    h: 'Step 2: Create .env and config/env.js',
    sub: 'सेटिंग्ज आणि सिक्रेट्स फाईल तयार करणे',
    notes: [
      ['Always wrap # in quotes', 'In .env, # starts a comment — wrap passwords like "Test@123#45" and DATE_BUTTON in quotes.'],
      ['Shell vars win over .env', 'dotenv does not overwrite variables already set in PowerShell ($env:LOOP_COUNT="1").'],
      ['Test LOOP_COUNT=1 first', 'Validate one iteration in 45 seconds before launching a 40-student batch.'],
    ],
    S: [
      {
        t: '1. What to Do & Why',
        m: 'काय करायचे आणि का गरजेचे?',
        d: 'Centralize URLs, credentials, OTP, DATE_BUTTON, and LOOP_COUNT so changing 1 line updates 20+ test files.',
        L: [
          ['o', 'Without .env: edit 20 test files whenever URL/month/loop changes'],
          ['o', 'With .env + config/env.js:'],
          ['g', '  1. .env -> raw secrets & runtime values'],
          ['g', '  2. config/env.js -> validates & selects dev/qa'],
          ['g', '  3. config/config.js -> require() & import wrapper'],
        ],
        T: 0,
      },
      {
        t: '2. Where to Create These Files',
        m: 'कुठे तयार करायचे?',
        d: 'Place .env at the Testsuite/ root next to playwright.config.js, and create env.js + config.js inside config/.',
        L: [
          ['c', 'mkdir config -Force'],
          ['c', 'New-Item -Path .env, config\\env.js, config\\config.js -ItemType File -Force'],
          ['g', '3 configuration files created'],
        ],
        T: 2,
      },
      {
        t: '3. Complete .env File',
        m: 'संपूर्ण .env फाईल व स्पष्टीकरण',
        d: 'Store DEV/STUDENT/FACULTY credentials, STATIC_OTP=123456, DATE_BUTTON, LOOP_COUNT=40, SLOWMO, and VIDEO_MODE.',
        L: [
          ['c', 'code .env'],
          ['o', 'DEV_URL=https://demo-erp.example.com/login'],
          ['o', 'STATIC_OTP=123456'],
          ['o', 'DATE_BUTTON="Tuesday, December 1st,"'],
          ['o', 'LOOP_COUNT=40 | SLOWMO=1000 | VIDEO_MODE=on'],
          ['g', 'Saved .env cleanly'],
        ],
        T: 2,
      },
      {
        t: '4. config/env.js Loader & Validator',
        m: 'config/env.js — वाचतो, तपासतो, एकच config देतो',
        d: 'Loads .env via dotenv, switches dev/qa by TEST_ENV, validates numbers via readInteger(), and exports one object.',
        L: [
          ['c', 'code config\\env.js'],
          ['o', 'readInteger(process.env.LOOP_COUNT, 40, "LOOP_COUNT")'],
          ['o', 'enableDbCleanup: process.env.ENABLE_DB_CLEANUP === "true"'],
          ['g', 'config/env.js validates & exports settings'],
        ],
        T: 3,
      },
      {
        t: '5. config.js, Wiring & Terminal Override',
        m: 'config.js, जोडणी आणि प्रत्यक्ष वापर',
        d: 'Support both CommonJS and ESM imports and override LOOP_COUNT temporarily from PowerShell without editing .env.',
        L: [
          ['c', 'code config\\config.js'],
          ['c', '$env:LOOP_COUNT="1"; npx playwright test tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js --headed'],
          ['g', 'Loop ran 1 time instead of 40 without touching .env!'],
        ],
        T: 4,
      },
    ],
    DX: [
      `<h3>1. What to Do &amp; Why It Is Required <span class="mr">(काय करायचे आणि का गरजेचे?)</span></h3>
      <p><b>What to do:</b> Create 3 files inside <code>Testsuite/</code>:</p>
      <ul>
        <li><code>.env</code> — stores raw values (<code>DEV_URL</code>, <code>DEV_EMAIL</code>, <code>DEV_PASSWORD</code>, <code>STATIC_OTP</code>, <code>DATE_BUTTON</code>, <code>LOOP_COUNT</code>).</li>
        <li><code>config/env.js</code> — reads <code>.env</code>, validates numbers, picks <code>dev</code> or <code>qa</code>, and exports one clean config object.</li>
        <li><code>config/config.js</code> — small compatibility wrapper so both <code>require()</code> and <code>import</code> work smoothly across all files.</li>
      </ul>
      <h4>Why It Is Required</h4>
      <p><b>English:</b> Imagine you have 20 test files. Tomorrow if the server URL changes (<code>demo-dev</code> → <code>demo-dev2</code>), the OTP changes, the month changes (November → December), or you want <code>LOOP_COUNT=2</code> instead of <code>40</code> for quick testing — without <code>.env</code>, you would have to edit 20 files! With <code>.env</code>, you edit 1 line in 1 file, and the entire project updates automatically. Also, <code>.env</code> is ignored in <code>.gitignore</code> so passwords are never leaked to Git.</p>
      <p class="mr">समजा तुमच्या प्रोजेक्टमध्ये २० टेस्ट फाइल्स आहेत. उद्या सर्व्हरची URL बदलली, पासवर्ड बदलला, महिना बदलल्यामुळे कॅलेंडर तारीख बदलली (DATE_BUTTON), किंवा तुम्हाला ४० ऐवजी फक्त २ वेळा लूप चालवायचा असेल (LOOP_COUNT=2), तर प्रत्येक फाईल उघडून बदल करावा लागणार नाही! फक्त .env मध्ये १ ओळ बदलली की संपूर्ण प्रोजेक्टमध्ये आपोआप अपडेट होते, आणि .gitignore मुळे पासवर्ड Git वर जात नाहीत.</p>`,

      `<h3>2. Where to Create These Files <span class="mr">(कुठे तयार करायचे?)</span></h3>
      ${codeBlock(`Testsuite/
├── config/
│   ├── config.js         ← Compatibility wrapper for fixtures
│   └── env.js            ← Main config loader & validator
├── .env                  ← Root of Testsuite (same level as playwright.config.js)
└── playwright.config.js`)}
      <h4>Terminal command (from <code>Testsuite/</code>)</h4>
      ${codeBlock('mkdir config -Force\nNew-Item -Path .env, config\\env.js, config\\config.js -ItemType File -Force')}
      ${tipBox('Why path.resolve(__dirname, "../.env") matters', 'By default, <code>dotenv.config()</code> looks in your current terminal folder. Passing <code>path.resolve(__dirname, "../.env")</code> guarantees <code>Testsuite/.env</code> is found even if someone triggers a script from a parent directory.')}`,

      `<h3>3. Complete <code>.env</code> Code + Line-by-Line Explanation <span class="mr">(संपूर्ण .env कोड)</span></h3>
      ${codeBlock(`# ==============================================================================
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
ENABLE_DB_CLEANUP=false`)}
      <h4>Line-by-Line Explanation:</h4>
      <ul>
        <li>Lines starting with <code>#</code>: Comments (ignored by dotenv).</li>
        <li><b>Quotes <code>"..."</code> around <code>DEV_PASSWORD</code> &amp; <code>DATE_BUTTON</code>:</b> In <code>.env</code> files, <code>#</code> starts an inline comment, so if a password contains <code>#</code> (like <code>Test@123#45</code>) or spaces/commas (like <code>"Tuesday, December 1st,"</code>), always wrap it in quotes!</li>
        <li><code>STATIC_OTP=123456</code>: Used whenever <code>AdmissionPage</code> or <code>FacultyPage</code> verifies phone/email OTP.</li>
        <li><code>DOB_DATE_BUTTON</code> (commented optional): Falls back to <code>DATE_BUTTON</code> when omitted, so you only uncomment it if the Date of Birth picker differs.</li>
        <li><code>LOOP_COUNT=40</code>: Controls <code>for (let i = 0; i &lt; config.loopCount; i++)</code> in <code>final_generalUG_loopadmission.spec.js</code>.</li>
        <li><code>ENABLE_DB_CLEANUP=false</code>: Keeps created admissions visible in the database after tests finish.</li>
      </ul>
      <p class="mr">मराठीत: .env मध्ये # म्हणजे कमेंट. ज्या व्हॅल्यूमध्ये #, space किंवा स्वल्पविराम (,) असेल — जसे की पासवर्ड किंवा "Tuesday, December 1st," — ती व्हॅल्यू नेहमी डबल कोट्स "..." मध्ये लिहावी.</p>`,

      `<h3>4. Complete <code>config/env.js</code> Code + Validation Matrix</h3>
      ${codeBlock(`const path = require('path');
// Load environment variables from Testsuite/.env into Node's process.env object
require('dotenv').config({ path: path.resolve(__dirname, '../.env'), quiet: true });
// Determine target execution environment (defaults to 'dev' if TEST_ENV is unset)
const ENV = process.env.TEST_ENV || 'dev';
function readInteger(value, fallback, name, minimum = 1) {
  if (value === undefined || value === '') return fallback;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < minimum) {
    throw new Error(\`\${name} must be an integer greater than or equal to \${minimum}; received "\${value}".\`);
  }
  return parsed;
}
// Configuration dictionary holding environment-specific settings (dev and qa)
const config = {
  dev: {
    baseURL: process.env.DEV_URL || process.env.BASE_URL || 'http://localhost:3000',
    email: process.env.DEV_EMAIL || '',
    password: process.env.DEV_PASSWORD || '',
    username: process.env.DEV_USERNAME || '',
  },
  qa: {
    baseURL: process.env.QA_URL || process.env.DEV_URL || process.env.BASE_URL || 'https://demo-erp.example.com/',
    email: process.env.QA_EMAIL || process.env.DEV_EMAIL || '',
    password: process.env.QA_PASSWORD || process.env.DEV_PASSWORD || '',
    username: process.env.QA_USERNAME || process.env.DEV_USERNAME || '',
  },
};
// Export consolidated configuration object
module.exports = {
  ...config[ENV],
  env: ENV,
  staticOtp: process.env.STATIC_OTP || '123456',
  dateButton: (process.env.DATE_BUTTON || '').trim() || 'Tuesday, December 1st,',
  dobDateButton:
    (process.env.DOB_DATE_BUTTON || '').trim() ||
    (process.env.DATE_BUTTON || '').trim() ||
    'Tuesday, December 1st,',
  loopCount: readInteger(process.env.LOOP_COUNT, 40, 'LOOP_COUNT'),
  studentEmail: process.env.STUDENT_EMAIL || 'demo.student@example.com',
  studentPassword: process.env.STUDENT_PASSWORD || 'DemoPass@123',
  facultyEmail: process.env.FACULTY_EMAIL || 'demo.faculty@example.com',
  facultyPassword: process.env.FACULTY_PASSWORD || 'DemoFaculty#123',
  slowMo: readInteger(process.env.SLOWMO, 0, 'SLOWMO', 0),
  videoMode: process.env.VIDEO_MODE || 'retain-on-failure',
  reportRetentionCount: parseInt(process.env.REPORT_RETENTION_COUNT || '5', 10),
  enableDbCleanup: process.env.ENABLE_DB_CLEANUP === 'true',
};`)}
      <h4>How <code>env.js</code> Guards Against Bad Config</h4>
      <table>
        <tr><th>Input in <code>.env</code> / Shell</th><th>What <code>env.js</code> Does</th><th>Why It Helps</th></tr>
        <tr><td><code>LOOP_COUNT=abc</code> or <code>0</code></td><td>Throws Error immediately via <code>readInteger(..., 1)</code></td><td>Fails fast in 0.1s instead of silently skipping the loop!</td></tr>
        <tr><td><code>SLOWMO=0</code></td><td>Accepted (<code>minimum = 0</code>)</td><td>Allows full-speed CI runs with zero artificial delay.</td></tr>
        <tr><td><code>ENABLE_DB_CLEANUP=false</code></td><td>Compares <code>=== 'true'</code> → boolean <code>false</code></td><td>In JavaScript, string <code>"false"</code> is truthy — explicit comparison prevents accidental DB deletion!</td></tr>
        <tr><td><code>...config[ENV]</code></td><td>Spreads active <code>dev</code> or <code>qa</code> keys onto root</td><td>Tests simply read <code>config.baseURL</code> instead of <code>config.dev.baseURL</code>.</td></tr>
      </table>`,

      `<h3>5. <code>config/config.js</code>, Framework Wiring &amp; Mistakes to Avoid</h3>
      ${codeBlock(`const config = require('./env.js');
module.exports = config;
module.exports.default = config;`)}
      <p><b>Why this exists (CommonJS + ESM Bridge):</b> <code>playwright.config.js</code> uses CommonJS (<code>require('./config/env')</code>), while modern test specs and <code>baseFixture.js</code> use ES Modules (<code>import config from '../config/config.js'</code>). Adding <code>module.exports.default = config</code> guarantees both import styles receive the exact same config object.</p>
      <h4>How config Connects Across the Whole Framework</h4>
      ${codeBlock(`  [.env]
    │  (loaded by dotenv — overridden by PowerShell $env: if set)
    ▼
  [config/env.js] ──────────────────────┬──────────────────────────┬────────────────────────┐
    │                                   │                          │                        │
    ▼                                   ▼                          ▼                        ▼
[playwright.config.js]         [config/config.js]        [pages/admissionPage.js]   [final_generalUG_loopadmission.spec.js]
• envConfig.baseURL            • baseFixture.js           • config.staticOtp         • config.loopCount (40)
• envConfig.videoMode            (auto-login email/pass)  • config.dateButton
                                                          • config.dobDateButton`)}
      <h4>Practical Example &amp; PowerShell Override</h4>
      ${codeBlock('# Temporary override in PowerShell for just 1 run (without editing .env!):\n$env:LOOP_COUNT="1"; npx playwright test tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js --headed')}
      ${tipBox('Precedence Rule', '<code>dotenv</code> never overwrites an environment variable already defined in your terminal! Remember to run <code>Remove-Item Env:LOOP_COUNT</code> when done testing 1 loop so <code>.env</code> takes over again.')}
      <ul>
        <li><b>ESLint CommonJS rule:</b> <code>config/**/*.js</code> uses <code>sourceType: 'commonjs'</code> in <code>eslint.config.mjs</code>.</li>
      </ul>`,
    ],
    TR: [
      [0, 'Testsuite/', 0, ''],
      [2, 'config/', 1, ''],
      [4, 'config.js', 2, 'CommonJS + ESM wrapper'],
      [3, 'env.js', 2, 'dotenv + readInteger validator'],
      [1, 'tests/', 1, 'Step 1'],
      [2, '.env', 1, 'raw credentials & settings'],
      [1, 'playwright.config.js', 1, 'reads config/env.js'],
    ],
  },
  {
    id: 'step-3',
    tab: '3 Utils',
    h: 'Step 3: Create & Understand utils/ Helpers',
    sub: 'मदतनीस फाइल्स तयार करणे',
    notes: [
      ['Avoid raw waitForTimeout()', 'Use WaitUtils.smartClick or waitForElementVisible; ESLint warns on raw waitForTimeout in specs.'],
      ['Use FAST_MODE=true', 'WaitUtils.pause automatically shrinks pauses to 50ms during fast smoke runs.'],
      ['Unique data every loop', 'dataGenerator.js uses fakerEN_IN + Date.now() + PAN regex so 40 admissions never collide.'],
    ],
    S: [
      {
        t: '1. Why utils/ Matters & VS Code Order',
        m: 'काय करायचे आणि का गरजेचे?',
        d: 'Reusable helpers in utils/ ordered identically to VS Code Explorer (A–Z): reporters, Faker data, dates, logger, and smart waits.',
        L: [
          ['c', 'mkdir utils -Force'],
          ['c', 'New-Item -Path utils\\CustomHTMLReporter.js, utils\\dataGenerator.js, utils\\dateSelect.js, utils\\Logger.js, utils\\WaitUtils.js -ItemType File -Force'],
          ['g', 'Core utils/ helpers created in VS Code order'],
        ],
        T: 1,
      },
      {
        t: '2. utils/CustomHTMLReporter.js (5 Lifecycle Methods)',
        m: 'CustomHTMLReporter.js — कस्टम HTML रिपोर्ट तयार करणे',
        d: 'Playwright calls onBegin, onTestBegin, onStepEnd, onTestEnd, and onEnd automatically to build reports/custom/index.html.',
        L: [
          ['o', '1. onBegin()     -> creates reports/custom/{screenshots,videos,traces}'],
          ['o', '2. onTestBegin() -> logs test title & starts step timer'],
          ['o', '3. onStepEnd()   -> collects step/hook duration & status'],
          ['o', '4. onTestEnd()   -> copies screenshots, .webm videos & trace .zip'],
          ['g', '5. onEnd()       -> writes reports/custom/index.html + report_<runId>.html'],
        ],
        T: 2,
      },
      {
        t: '3. utils/dataGenerator.js',
        m: 'dataGenerator.js — युनिक भारतीय विद्यार्थी डेटा',
        d: 'Generates unique Indian names, 9/8-prefixed mobiles, timestamp emails, valid PAN, DTE number, and SSC/HSC data.',
        L: [
          ['c', 'code utils\\dataGenerator.js'],
          ['o', 'generateAdmissionData() -> { firstName, mobile, email, panNumber, dteNumber, ... }'],
          ['g', 'Unique Indian student data generator ready'],
        ],
        T: 3,
      },
      {
        t: '4. utils/dateSelect.js',
        m: 'dateSelect.js — कॅलेंडर तारीख हेल्पर',
        d: 'Builds calendar day locators from .env DATE_BUTTON, with allowAnyWeekday fallback for past DOB years.',
        L: [
          ['c', 'code utils\\dateSelect.js'],
          ['o', 'getDateButtonLocator(page, config.dobDateButton, { allowAnyWeekday: true })'],
          ['g', 'Calendar helper ready'],
        ],
        T: 4,
      },
      {
        t: '5. utils/Logger.js',
        m: 'Logger.js — टर्मिनल आणि लॉग फाईल्स',
        d: 'Outputs color-coded timestamps to terminal and saves execution.log + error.log in reports/logs/.',
        L: [
          ['c', 'code utils\\Logger.js'],
          ['o', '[2026-12-03 10:15:02.123] ℹ️ [INFO] [AuthFixture] Logged in'],
          ['o', 'Writes reports/logs/execution.log & error.log'],
          ['g', 'Logger singleton + attachLogToTest ready'],
        ],
        T: 5,
      },
      {
        t: '6. utils/WaitUtils.js & Framework Flow',
        m: 'WaitUtils.js आणि संपूर्ण जोडणी',
        d: 'Safe pause (respects FAST_MODE and closed tabs), smartClick, smartFill, and fast-fail networkidle wait.',
        L: [
          ['c', 'code utils\\WaitUtils.js'],
          ['o', 'WaitUtils.smartClick(locator) -> visible + scroll + click'],
          ['o', 'WaitUtils.waitForPageLoad(page) -> networkidle capped at 2000ms'],
          ['g', 'WaitUtils static helpers ready'],
        ],
        T: 6,
      },
      {
        t: '7. Complete Guide to All 14 Files in utils/',
        m: 'utils/ फोल्डरमधील सर्व १४ फाईल्सची माहिती',
        d: 'Quick reference for all 14 files in VS Code Explorer order: authNavigation.js through WaitUtils.js.',
        L: [
          ['o', 'authNavigation.js | CleanupManager.js | courseStartToEndRunner.js | CustomHTMLReporter.js'],
          ['o', 'dataGenerator.js | dateSelect.js | globalTeardown.js | Logger.js'],
          ['o', 'networkInterceptor.js | tagUtils.js | testUtils.js'],
          ['g', 'VerificationUtils.js | vpnHelper.js | WaitUtils.js -> All 14 helpers ready!'],
        ],
        T: 7,
      },
    ],
    DX: [
      `<h3>1. What to Do &amp; Why It Is Required <span class="mr">(काय करायचे आणि का गरजेचे?)</span></h3>
      <p>The <code>Testsuite/utils/</code> folder holds reusable helper modules arranged alphabetically in VS Code Explorer:</p>
      <ul>
        <li><code>CustomHTMLReporter.js</code> — generates the custom HTML dashboard &amp; collects failure screenshots/videos/traces.</li>
        <li><code>dataGenerator.js</code> — generates unique Indian student &amp; parent admission data on every loop run.</li>
        <li><code>dateSelect.js</code> — builds the calendar date button locator using <code>DATE_BUTTON</code> from <code>.env</code>.</li>
        <li><code>Logger.js</code> — prints colored logs to terminal and writes <code>reports/logs/execution.log</code> &amp; <code>error.log</code>.</li>
        <li><code>WaitUtils.js</code> — handles smart waits (<code>smartClick</code>, <code>smartFill</code>, <code>waitForPageLoad</code>, <code>pause</code>) safely.</li>
      </ul>
      <h4>Why It Is Required</h4>
      <ul>
        <li><b>Eliminates flakiness &amp; duplication:</b> Raw <code>page.waitForTimeout(5000)</code> slows down tests, triggers ESLint warnings, and crashes if a tab closes mid-wait.</li>
        <li><b>Guarantees unique database records:</b> Hardcoded emails/mobiles fail on the 2nd admission with <i>"Already exists!"</i> errors. <code>dataGenerator.js</code> guarantees uniqueness across all 40 loops.</li>
      </ul>
      <p class="mr">थेट <code>waitForTimeout()</code> वापरल्याने टेस्ट स्लो होते. <code>WaitUtils</code> बटण दिसण्याची योग्य वाट पाहतो, आणि <code>dataGenerator.js</code> ४० वेळा अ‍ॅडमिशन करताना प्रत्येक वेळी नवीन नाव, मोबाईल, ईमेल व DTE नंबर तयार करतो.</p>
      ${codeBlock('mkdir utils -Force\nNew-Item -Path utils\\CustomHTMLReporter.js, utils\\dataGenerator.js, utils\\dateSelect.js, utils\\Logger.js, utils\\WaitUtils.js -ItemType File -Force')}`,

      `<h3>2. <code>utils/CustomHTMLReporter.js</code> — 5 Lifecycle Methods <span class="mr">(कस्टम HTML रिपोर्ट तयार करणे)</span></h3>
      <p>Playwright calls these <b>5 reporter lifecycle methods</b> automatically while your test suite executes:</p>
      ${codeBlock(`// Testsuite/utils/CustomHTMLReporter.js (Core Lifecycle Methods)
const fs = require('fs');
const path = require('path');

class CustomHTMLReporter {
  constructor(options = {}) {
    this.options = options;
    this.testResults = [];
    this.startTime = new Date();
    this.suiteStats = { total: 0, passed: 0, failed: 0, skipped: 0, flaky: 0 };
    this.testStepsMap = new Map();
    this.testCounter = 0;
    this.outputDir = path.resolve(__dirname, '..', 'reports', 'custom');
    this.runId = '';
  }

  // 1. Runs ONCE before all tests start — creates folders & prints banner
  onBegin(config, suite) {
    this.startTime = new Date();
    const now = this.startTime;
    this.runId = \`\${now.getFullYear()}\${String(now.getMonth() + 1).padStart(2, '0')}\${String(now.getDate()).padStart(2, '0')}_\${String(now.getHours()).padStart(2, '0')}\${String(now.getMinutes()).padStart(2, '0')}\${String(now.getSeconds()).padStart(2, '0')}\`;
    ['', 'screenshots', 'videos', 'traces'].forEach((sub) => {
      const dir = sub ? path.join(this.outputDir, sub) : this.outputDir;
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    });
    console.log(\`Started: \${this.startTime.toLocaleString()} | Total Tests: \${suite.allTests().length}\`);
  }

  // 2. Runs when EACH test starts
  onTestBegin(test) {
    this.testCounter++;
    this.testStepsMap.set(test.id, []);
    console.log(\`[REPORT] ▶ RUNNING: \${test.title} (\${path.basename(test.location.file)}:\${test.location.line})\`);
  }

  // 3. Collects step/hook timings
  onStepEnd(test, result, step) {
    if (step.category === 'test.step' || step.category === 'hook') {
      const steps = this.testStepsMap.get(test.id) || [];
      steps.push({
        title: step.title,
        category: step.category,
        duration: step.duration || 0,
        status: step.error ? 'failed' : 'passed',
        startTime: step.startTime ? new Date(step.startTime).toLocaleTimeString() : '',
        error: step.error ? (step.error.message || String(step.error)) : null,
      });
      this.testStepsMap.set(test.id, steps);
    }
  }

  // 4. Runs when EACH test finishes — updates counts + copies screenshots/videos/traces
  onTestEnd(test, result) {
    this.suiteStats.total++;
    let status = 'passed';
    if (result.status === 'passed') {
      this.suiteStats.passed++;
      status = 'passed';
    } else if (result.status === 'failed' || result.status === 'timedOut') {
      this.suiteStats.failed++;
      status = result.status === 'timedOut' ? 'timedOut' : 'failed';
    } else {
      this.suiteStats.skipped++;
      status = 'skipped';
    }

    const screenshots = [];
    let videoRelativePath = null;
    let traceRelativePath = null;

    // Copies attachments into reports/custom/screenshots, videos, traces
    if (result.attachments && Array.isArray(result.attachments)) {
      result.attachments.forEach((att, index) => {
        if (att.contentType && att.contentType.startsWith('image/')) {
          const fileName = \`screenshot_\${this.testCounter}_\${index + 1}.png\`;
          const destPath = path.join(this.outputDir, 'screenshots', fileName);
          if (att.path && fs.existsSync(att.path)) {
            fs.copyFileSync(att.path, destPath);
            screenshots.push({ name: att.name || \`Screenshot \${screenshots.length + 1}\`, path: \`screenshots/\${fileName}\` });
          } else if (att.body) {
            fs.writeFileSync(destPath, att.body);
            screenshots.push({ name: att.name || \`Screenshot \${screenshots.length + 1}\`, path: \`screenshots/\${fileName}\` });
          }
        } else if (att.contentType === 'video/webm' || (att.path && att.path.endsWith('.webm'))) {
          const fileName = \`video_\${this.testCounter}.webm\`;
          const destPath = path.join(this.outputDir, 'videos', fileName);
          if (att.path && fs.existsSync(att.path)) {
            fs.copyFileSync(att.path, destPath);
            videoRelativePath = \`videos/\${fileName}\`;
          }
        } else if (att.name === 'trace' || (att.path && att.path.endsWith('.zip'))) {
          const fileName = \`trace_\${this.testCounter}.zip\`;
          const destPath = path.join(this.outputDir, 'traces', fileName);
          if (att.path && fs.existsSync(att.path)) {
            fs.copyFileSync(att.path, destPath);
            traceRelativePath = \`traces/\${fileName}\`;
          }
        }
      });
    }

    this.testResults.push({
      id: \`test-\${this.testCounter}\`,
      title: test.title,
      file: path.relative(process.cwd(), test.location.file).replace(/\\\\/g, '/'),
      line: test.location.line,
      duration: result.duration,
      status,
      error: result.error ? (result.error.message || String(result.error)) : null,
      errorStack: result.error ? (result.error.stack || '') : null,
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
    const passRate = this.suiteStats.total > 0
      ? ((this.suiteStats.passed / this.suiteStats.total) * 100).toFixed(1)
      : '0.0';
    const htmlContent = this.generateHtml({
      stats: this.suiteStats,
      passRate,
      duration: this.formatDuration(durationMs),
      startTime: this.startTime.toLocaleString(),
      endTime: endTime.toLocaleString(),
      tests: this.testResults,
      env: process.env.TEST_ENV || 'dev',
      runId: this.runId,
    });
    if (!fs.existsSync(this.outputDir)) fs.mkdirSync(this.outputDir, { recursive: true });
    fs.writeFileSync(path.join(this.outputDir, 'index.html'), htmlContent, 'utf8');
    fs.writeFileSync(path.join(this.outputDir, \`report_\${this.runId}.html\`), htmlContent, 'utf8');
  }
}

module.exports = CustomHTMLReporter;`)}
      <p class="mr">मराठीत: <code>CustomHTMLReporter.js</code> मधील <code>onBegin</code> सुरुवातीला फोल्डर बनवते, <code>onTestEnd</code> प्रत्येक टेस्टचे निकाल + स्क्रीनशॉट्स + व्हिडिओ गोळा करते, आणि शेवटी <code>onEnd</code> मधून <code>reports/custom/index.html</code> डॅशबोर्ड तयार होतो.</p>`,

      `<h3>3. <code>utils/dataGenerator.js</code> <span class="mr">(युनिक विद्यार्थी डेटा)</span></h3>
      ${codeBlock(`// Testsuite/utils/dataGenerator.js
import { fakerEN_IN as faker } from '@faker-js/faker';

export function generateAdmissionData() {
  const firstName = faker.person.firstName();
  const middleName = faker.person.middleName();
  const lastName = faker.person.lastName();

  // Primary mobile starts with '9', Father's mobile starts with '8'
  const mobile = '9' + Math.floor(100000000 + Math.random() * 900000000);
  const fathermobile = '8' + Math.floor(100000000 + Math.random() * 900000000);

  // Guaranteed unique email using timestamp + 4 random digits
  const uniqueId = \`\${Date.now()}\${faker.string.numeric(4)}\`;
  const email = \`\${firstName}\${uniqueId}@example.com\`;
  const fatherEmail = \`\${firstName}\${uniqueId}@example.com\`;
  const grNumber = faker.number.int({ min: 1000, max: 99999 });

  const address = faker.location.streetAddress();
  const twelveDigitNumber = faker.string.numeric(12);
  const panNumber = \`ABCDE\${faker.string.numeric(4)}\${faker.string.alpha(1).toUpperCase()}\`;
  const dteNumber = \`DTE\${new Date().getFullYear()}\${faker.string.numeric(6)}\`;

  return {
    firstName, middleName, lastName,
    mobile, fathermobile, email, fatherEmail,
    password: process.env.STUDENT_PASSWORD || 'DemoPass@123',
    address, twelveDigitNumber, panNumber, grNumber, dteNumber,
    motherFirstName: faker.person.firstName('female'),
    fatherFirstName: faker.person.firstName('male'),
    fatherMiddleName: faker.person.firstName('male'),
    placeOfBirth: faker.location.city(),
    homeUniversity: 'Pune',
    stateMeritNo: String(faker.number.int({ min: 1000, max: 9999 })),
    schoolName10th: \`\${faker.location.city()} Public School\`,
    schoolName12th: \`\${faker.location.city()} Higher Secondary School\`,
    examSeatNo10th: 'SSC' + faker.string.numeric(6),
    examSeatNo12th: 'HSC' + faker.string.numeric(6),
    transactionId: 'TXN' + faker.string.alphanumeric(12).toUpperCase(),
  };
}`)}
      <h4>Indian Validation Patterns Built Into Every Student</h4>
      <ul>
        <li><code>mobile</code> / <code>fathermobile</code>: 10 digits starting with <code>9</code> or <code>8</code> so Indian phone regex validators always accept them.</li>
        <li><code>uniqueId = Date.now() + 4 digits</code>: Millisecond timestamp guarantees zero duplicate email collisions even across 40 loops or multiple days.</li>
        <li><code>panNumber</code>: Strictly follows India's 10-char PAN rule (5 uppercase letters + 4 digits + 1 uppercase letter, e.g. <code>ABCDE4821K</code>), while <code>twelveDigitNumber</code> generates a valid 12-digit Aadhaar-length number.</li>
      </ul>`,

      `<h3>4. <code>utils/dateSelect.js</code> <span class="mr">(कॅलेंडर तारीख हेल्पर)</span></h3>
      ${codeBlock(`// Testsuite/utils/dateSelect.js
import { expect } from '@playwright/test';
import config from '../config/env.js';

function escapeRegExp(value) {
  return value.replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&');
}

export function getDateButtonLocator(
  page,
  dateButtonName = config.dateButton,
  { allowAnyWeekday = false } = {}
) {
  const exactBtn = page.getByRole('button', { name: dateButtonName });
  if (!allowAnyWeekday || typeof dateButtonName !== 'string') return exactBtn;

  const monthDayMatch = dateButtonName.match(/,\\s*(.+)$/);
  if (!monthDayMatch) return exactBtn;

  const monthDayPattern = new RegExp(\`,\\\\s*\${escapeRegExp(monthDayMatch[1])}\`, 'i');
  return exactBtn.or(page.getByRole('button', { name: monthDayPattern })).first();
}`)}
      ${tipBox('Why allowAnyWeekday exists', 'React DayPicker buttons use aria-labels like <code>"Tuesday, December 1st,"</code>. When a Date of Birth calendar opens to a past birth year (where Dec 1st was a Thursday, not Tuesday), <code>monthDayMatch</code> strips the weekday and matches <code>/, December 1st,/i</code> automatically!')}`,

      `<h3>5. <code>utils/Logger.js</code> <span class="mr">(टर्मिनल आणि फाईल लॉगिंग)</span></h3>
      ${codeBlock(`// Testsuite/utils/Logger.js
import fs from 'fs';
import path from 'path';

export const LogLevel = { DEBUG: 0, INFO: 1, WARN: 2, ERROR: 3 };

const Colors = {
  Reset: '\\x1b[0m', Bright: '\\x1b[1m', Gray: '\\x1b[90m',
  Red: '\\x1b[31m', Green: '\\x1b[32m', Yellow: '\\x1b[33m',
  Cyan: '\\x1b[36m', Magenta: '\\x1b[35m',
};

class Logger {
  constructor() {
    this.logsDir = path.resolve(__dirname, '..', 'reports', 'logs');
    this.executionLogFile = path.join(this.logsDir, 'execution.log');
    this.errorLogFile = path.join(this.logsDir, 'error.log');
    this.currentLevel = this._getLogLevelFromEnv();
    this._ensureLogsDirectory();
  }
  _getLogLevelFromEnv() {
    const envLevel = (process.env.LOG_LEVEL || 'INFO').toUpperCase();
    return LogLevel[envLevel] !== undefined ? LogLevel[envLevel] : LogLevel.INFO;
  }
  _ensureLogsDirectory() {
    try {
      if (!fs.existsSync(this.logsDir)) fs.mkdirSync(this.logsDir, { recursive: true });
    } catch (err) { console.error('Failed to create logs directory:', err); }
  }
  _getTimestamp() {
    return new Date().toISOString().replace('T', ' ').replace('Z', '');
  }
  log(levelName, levelValue, message, tag = '', color = Colors.Reset, badge = '') {
    if (levelValue < this.currentLevel) return;
    const timestamp = this._getTimestamp();
    const tagStr = tag ? \` [\${tag}]\` : '';
    console.log(\`\${Colors.Gray}[\${timestamp}]\${Colors.Reset} \${badge} \${color}\${Colors.Bright}[\${levelName}]\${Colors.Reset}\${tagStr} \${message}\`);
    const fileEntry = \`[\${timestamp}] [\${levelName}]\${tagStr} \${message}\\n\`;
    this._ensureLogsDirectory();
    fs.appendFileSync(this.executionLogFile, fileEntry, 'utf8');
    if (levelValue >= LogLevel.ERROR) fs.appendFileSync(this.errorLogFile, fileEntry, 'utf8');
  }
  info(message, tag = '')    { this.log('INFO', LogLevel.INFO, message, tag, Colors.Cyan, 'ℹ️'); }
  success(message, tag = '') { this.log('SUCCESS', LogLevel.INFO, message, tag, Colors.Green, '✅'); }
  step(message, tag = '')    { this.log('STEP', LogLevel.INFO, message, tag, Colors.Magenta, '⌛'); }
  warn(message, tag = '')    { this.log('WARN', LogLevel.WARN, message, tag, Colors.Yellow, '⚠️'); }
  error(message, err = null, tag = '') {
    const details = err ? \`\\n\${err.stack || err.message || String(err)}\` : '';
    this.log('ERROR', LogLevel.ERROR, \`\${message}\${details}\`, tag, Colors.Red, '❌');
  }
  async attachLogToTest(testInfo, name = 'execution-log') {
    if (!testInfo) return;
    if (fs.existsSync(this.executionLogFile)) {
      await testInfo.attach(name, { path: this.executionLogFile, contentType: 'text/plain' });
    }
  }
}

export const logger = new Logger();
export default logger;
export { Logger };`)}
      <ul>
        <li><b>Log-level gate (<code>LogLevel</code>):</b> Set <code>$env:LOG_LEVEL="ERROR"</code> to silence noisy INFO logs, or keep <code>INFO</code> (default) for full step auditing.</li>
        <li><b>Dual file streams:</b> Every log goes to <code>execution.log</code>, while failures also copy into <code>error.log</code> so you can spot broken runs instantly without scrolling through 1,000 lines.</li>
        <li><b>Singleton export:</b> <code>export const logger = new Logger()</code> ensures every Page Object, Fixture, and Spec writes cleanly to the same log file.</li>
      </ul>`,

      `<h3>6. <code>utils/WaitUtils.js</code> &amp; Framework Flow <span class="mr">(स्मार्ट वेट्स आणि जोडणी)</span></h3>
      ${codeBlock(`// Testsuite/utils/WaitUtils.js
import { expect } from '@playwright/test';
import { logger } from './Logger.js';

export class WaitUtils {
  static async pause(page, ms = 500) {
    try {
      if (page.isClosed()) return;
      if (process.env.FAST_MODE === 'true') {
        await page.waitForTimeout(Math.min(ms, 50));
        return;
      }
      await page.waitForTimeout(ms);
    } catch (e) {
      if (e.message && (e.message.includes('closed') || e.message.includes('Target'))) return;
      throw e;
    }
  }

  static async waitForElementVisible(locator, timeout = 10000) {
    logger.step('Waiting for element to be visible...', 'WaitUtils');
    await locator.first().waitFor({ state: 'visible', timeout });
  }

  static async waitForPageLoad(page, timeout = 10000) {
    logger.step('Waiting for page DOM ready...', 'WaitUtils');
    await page.waitForLoadState('domcontentloaded', { timeout: Math.min(timeout, 6000) }).catch(() => {});
    // Fast-fail cap of 2000ms prevents hanging on background analytics/sockets
    await page.waitForLoadState('networkidle', { timeout: Math.min(timeout, 2000) }).catch(() => {});
  }

  static async smartClick(locator, options = {}) {
    const target = locator.first();
    await target.waitFor({ state: 'visible', timeout: options.timeout || 8000 });
    await target.scrollIntoViewIfNeeded().catch(() => {});
    await target.click(options);
  }

  static async smartFill(locator, text, options = {}) {
    const target = locator.first();
    await target.waitFor({ state: 'visible', timeout: options.timeout || 8000 });
    await target.fill(text, options);
  }
}`)}
      <h4>How <code>utils/</code> Connects to the Whole Framework</h4>
      ${codeBlock(`                [config/env.js] (.env settings)
                       │
                       ▼
[utils/Logger.js] ◀── [utils/WaitUtils.js] ──▶ [pages/BasePage.js] → [pages/loginPage.js]
        │                                              │
        ▼                                              ▼
[fixtures/baseFixture.js]                     [pages/admissionPage.js] ◀── [utils/dateSelect.js]
                                                       ▲
                                                       │ passes data
[utils/dataGenerator.js] ──────────────────▶ [final_generalUG_loopadmission.spec.js]`)}
      <ul>
        <li><b><code>networkidle</code> capped at <code>2000ms</code>:</b> Stops Playwright from hanging on background React analytics/WebSocket connections.</li>
        <li><b><code>FAST_MODE="true"</code>:</b> Shrinks pauses to <code>50ms</code> when running quick smoke tests.</li>
      </ul>`,

      `<h3>7. Complete Guide to All 14 Files in <code>utils/</code> <span class="mr">(VS Code प्रमाणे सर्व १४ फाइल्स)</span></h3>
      <p>Every utility helper in <code>Testsuite/utils/</code> listed in exact VS Code Explorer alphabetical order:</p>
      <table>
        <tr><th>File (VS Code Order)</th><th>Primary Role &amp; Key Export(s)</th></tr>
        <tr><td><code>authNavigation.js</code></td><td>Direct login + <code>/erp-master</code> opener (<code>loginAndOpenErpMaster</code>).</td></tr>
        <tr><td><code>CleanupManager.js</code></td><td>Tracks created admissions (<code>register</code>), purges old reports (<code>purgeStaleReports</code>).</td></tr>
        <tr><td><code>courseStartToEndRunner.js</code></td><td>Shared course creation loop (<code>runCoursesStartToEnd</code>) used across departments.</td></tr>
        <tr><td><code>CustomHTMLReporter.js</code></td><td>Builds <code>reports/custom/index.html</code> &amp; timestamped history reports.</td></tr>
        <tr><td><code>dataGenerator.js</code></td><td>Generates unique student/parent data via Faker (<code>generateAdmissionData</code>).</td></tr>
        <tr><td><code>dateSelect.js</code></td><td>Reads <code>DATE_BUTTON</code> from <code>.env</code> (<code>getDateButtonLocator</code>).</td></tr>
        <tr><td><code>globalTeardown.js</code></td><td>Runs once after all tests finish to trigger cleanup.</td></tr>
        <tr><td><code>Logger.js</code></td><td>Writes <code>reports/logs/execution.log</code> &amp; <code>error.log</code>.</td></tr>
        <tr><td><code>networkInterceptor.js</code></td><td>Captures <code>fetch</code>/<code>xhr</code> API traffic when enabled.</td></tr>
        <tr><td><code>tagUtils.js</code></td><td>Defines <code>@bvt</code>, <code>@sanity</code>, <code>@regression</code>, <code>@smoke</code>, <code>@e2e</code>.</td></tr>
        <tr><td><code>testUtils.js</code></td><td>Viewport helpers, <code>captureScreenshot</code>, <code>waitOnFailure</code>.</td></tr>
        <tr><td><code>VerificationUtils.js</code></td><td>Soft <code>expect.soft</code> assertions (table row, toast, URL).</td></tr>
        <tr><td><code>vpnHelper.js</code></td><td>Launches Chromium with <code>../demo-vpn-extension</code> (<code>launchBrowserWithVPN</code>).</td></tr>
        <tr><td><code>WaitUtils.js</code></td><td>Smart waits (<code>smartClick</code>, <code>smartFill</code>, <code>pause</code>, <code>waitForPageLoad</code>).</td></tr>
      </table>`,
    ],
    TR: [
      [1, 'utils/', 0, ''],
      [7, 'authNavigation.js', 1, 'direct login + /erp-master'],
      [7, 'CleanupManager.js', 1, 'register + purgeStaleReports'],
      [7, 'courseStartToEndRunner.js', 1, 'shared course loop runner'],
      [2, 'CustomHTMLReporter.js', 1, '5 hooks -> reports/custom/'],
      [3, 'dataGenerator.js', 1, 'unique Indian Faker data'],
      [4, 'dateSelect.js', 1, 'DATE_BUTTON locator helper'],
      [7, 'globalTeardown.js', 1, 'runs once after all tests'],
      [5, 'Logger.js', 1, 'execution.log & error.log'],
      [7, 'networkInterceptor.js', 1, 'fetch/xhr API monitor'],
      [7, 'tagUtils.js', 1, '@bvt, @sanity, @smoke, @e2e'],
      [7, 'testUtils.js', 1, 'screenshots & waitOnFailure'],
      [7, 'VerificationUtils.js', 1, 'soft expect.soft checks'],
      [7, 'vpnHelper.js', 1, 'Chromium VPN launcher'],
      [6, 'WaitUtils.js', 1, 'smartClick, smartFill, FAST_MODE'],
    ],
  },
  {
    id: 'step-4',
    tab: '4 Fixtures',
    h: 'Step 4: Create fixtures/baseFixture.js',
    sub: 'ऑटो-लॉगिन आणि टेस्ट सेटअप तयार करणे',
    notes: [
      ['Pick the right test import', 'Use baseFixture.js + { loggedInPage } for ERP flows; use { page } when testing Login itself.'],
      ['Delete .auth/session.json', 'When switching DEV_EMAIL or DEV_URL in .env, remove cached session.json (2h TTL).'],
      ['Never commit .auth/', '.auth/ holds active cookies & localStorage JWT tokens and stays in .gitignore.'],
    ],
    S: [
      {
        t: '1. Why Fixtures & Where to Create',
        m: 'फिक्स्चरची गरज आणि ठिकाण',
        d: 'Avoid repeating login steps in 50 spec files and reuse .auth/session.json for 2 hours.',
        L: [
          ['c', 'mkdir fixtures -Force'],
          ['c', 'New-Item -Path fixtures\\baseFixture.js -ItemType File -Force'],
          ['g', 'fixtures/baseFixture.js ready'],
        ],
        T: 1,
      },
      {
        t: '2. Complete baseFixture.js Implementation',
        m: 'संपूर्ण baseFixture.js कोड',
        d: 'Extends Playwright test with autoWaitOnFailure, logger, enhanced page, and loggedInPage (cookies + localStorage cache).',
        L: [
          ['c', 'code fixtures\\baseFixture.js'],
          ['o', 'autoWaitOnFailure: { auto: true }'],
          ['o', 'logger: logs TEST START / PASSED / FAILED + attaches execution.log'],
          ['o', 'loggedInPage: restores .auth/session.json (< 2h) or runs LoginPage'],
          ['g', '4 custom fixtures configured'],
        ],
        T: 2,
      },
      {
        t: '3. How await use(...) Sandwich Works',
        m: 'await use(...) आणि प्रत्येक ओळीचे स्पष्टीकरण',
        d: 'Code before await use() runs as Pre-test setup; code after await use() runs as Post-test logging/teardown.',
        L: [
          ['o', '1. BEFORE await use(page) -> attachNetworkInterceptor + logViewport + auth'],
          ['g', '2. AT await use(page)     -> Your .spec.js test executes'],
          ['o', '3. AFTER await use(page)  -> duration, status, attachLogToTest, waitOnFailure'],
        ],
        T: 2,
      },
      {
        t: '4. Wiring, Admission Example & Mistakes',
        m: 'जोडणी, प्रत्यक्ष उदाहरण आणि महत्त्वाच्या सूचना',
        d: 'Specs import { test, expect } from baseFixture.js and immediately start on the dashboard.',
        L: [
          ['o', "import { test, expect } from '../../../../fixtures/baseFixture.js';"],
          ['o', 'test("Admission loop", async ({ loggedInPage }) => { ... })'],
          ['g', 'Step 4 complete! Ready for Step 5 (pages/ POM)'],
        ],
        T: 3,
      },
    ],
    DX: [
      `<h3>1. What to Do &amp; Why It Is Required <span class="mr">(काय करायचे आणि का गरजेचे?)</span></h3>
      <p>Create <code>Testsuite/fixtures/baseFixture.js</code> using <code>test.extend(...)</code> to define 4 custom fixtures:</p>
      <ol>
        <li><code>autoWaitOnFailure</code> — optional debug pause if a test fails (<code>WAIT_ON_FAILURE=true</code>).</li>
        <li><code>logger</code> — logs start/pass/fail + attaches <code>execution.log</code> to the report.</li>
        <li><code>page</code> — enhances the normal browser page with network logging &amp; viewport info.</li>
        <li><code>loggedInPage</code> — gives your test an <b>already logged-in</b> browser page (reusing <code>.auth/session.json</code> if &lt; 2 hours old, or logging in via <code>LoginPage</code>).</li>
      </ol>
      ${tipBox('Why Fixtures Beat beforeEach', 'Playwright fixtures use <b>on-demand dependency injection</b>: <code>loggedInPage</code> only logs in when a test explicitly requests <code>{ loggedInPage }</code>, whereas <code>beforeEach</code> runs even on tests that don\'t need login. Plus, fixtures cleanly encapsulate both setup and teardown in one block.')}
      <p class="mr">समजा तुमच्याकडे ५० टेस्ट फाइल्स आहेत. प्रत्येक टेस्टच्या सुरुवातीला लॉगिन कोड पुन्हा लिहायची गरज नाही! <code>baseFixture.js</code> मुळे टेस्ट सुरू होण्याआधीच लॉगिन आपोआप होते आणि सेशन <code>.auth/session.json</code> मध्ये २ तासांसाठी सेव्ह राहते.</p>
      ${codeBlock('mkdir fixtures -Force\nNew-Item -Path fixtures\\baseFixture.js -ItemType File -Force')}`,

      `<h3>2. Complete <code>fixtures/baseFixture.js</code> Code</h3>
      ${codeBlock(`import fs from 'fs';
import path from 'path';
import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage.js';
import config from '../config/config.js';
import { attachNetworkInterceptor } from '../utils/networkInterceptor.js';
import { logger } from '../utils/Logger.js';
import {
  getViewport, getLayoutInfo, logViewportInfo, VIEWPORT_PRESETS,
  setViewportPreset, autoDetectAndSelectLayout, selectByLayout, waitOnFailure
} from '../utils/testUtils.js';

export const test = base.extend({
  // 1. Automatic fixture: only pauses on failure if WAIT_ON_FAILURE=true
  autoWaitOnFailure: [
    async ({}, use, testInfo) => {
      await use(); // <-- Test runs here
      if (testInfo.status !== testInfo.expectedStatus &&
          (process.env.WAIT_ON_FAILURE === 'true' || process.env.WAIT_ON_FAILURE_MS)) {
        await waitOnFailure(testInfo, 15000);
      }
    },
    { auto: true },
  ],

  // 2. Logger fixture: logs start before test, pass/fail + log attachment after test
  logger: async ({}, use, testInfo) => {
    logger.info(\`🧪 TEST START: \${testInfo.title}\`, 'TestRunner');
    const startTime = Date.now();
    await use(logger);
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    if (testInfo.status === 'passed') {
      logger.success(\`✅ TEST PASSED: \${testInfo.title} (\${duration}s)\`, 'TestRunner');
    } else {
      logger.error(\`❌ TEST FAILED: \${testInfo.title} (\${duration}s)\`, testInfo.error, 'TestRunner');
    }
    await logger.attachLogToTest(testInfo);
  },

  // 3. Enhanced 'page' fixture (when a test uses { page } without auto-login)
  page: async ({ page, logger }, use) => {
    await attachNetworkInterceptor(page);
    await logViewportInfo(page, logger);
    await use(page);
  },

  // 4. 'loggedInPage' fixture (reuses cached session OR performs fresh LoginPage login)
  loggedInPage: async ({ page, context, logger }, use) => {
    await attachNetworkInterceptor(page);
    await logViewportInfo(page, logger);

    const authFile = path.resolve(process.cwd(), '.auth', 'session.json');
    let sessionValid = false;

    // A. Try reusing saved session if younger than 2 hours
    if (fs.existsSync(authFile)) {
      try {
        const stats = fs.statSync(authFile);
        if (Date.now() - stats.mtimeMs < 2 * 60 * 60 * 1000) {
          const authData = JSON.parse(fs.readFileSync(authFile, 'utf8'));
          if (authData.cookies?.length) {
            await context.addCookies(authData.cookies);
            sessionValid = true;
          }
          if (authData.origins?.length) {
            for (const origin of authData.origins) {
              if (origin.localStorage?.length) {
                await context.addInitScript(({ items }) => {
                  try {
                    for (const item of items) window.localStorage.setItem(item.name, item.value);
                  } catch (error) { void error; }
                }, { originUrl: origin.origin, items: origin.localStorage });
                sessionValid = true;
              }
            }
          }
        }
      } catch (error) { void error; sessionValid = false; }
    }

    // B. Verify restored session did not redirect back to /login
    if (sessionValid) {
      logger.info('⚡ Reusing cached session authentication state...', 'AuthFixture');
      await page.goto(config.baseURL || '/', { waitUntil: 'domcontentloaded' });
      if (page.url().includes('/login')) sessionValid = false;
      else logger.success('✅ Restored session successfully without UI login overhead.', 'AuthFixture');
    }

    // C. Fallback: Fresh UI login via LoginPage & save .auth/session.json
    if (!sessionValid) {
      const loginPage = new LoginPage(page);
      logger.info('🔐 Performing automated login for loggedInPage fixture...', 'AuthFixture');
      if (!page.url().includes('/login')) {
        await page.goto(config.baseURL || '/', { waitUntil: 'domcontentloaded' });
      }
      const isAlreadyLoggedIn = !page.url().includes('/login') &&
        !(await loginPage.emailInput.isVisible({ timeout: 2000 }).catch(() => false));
      if (!isAlreadyLoggedIn) {
        await loginPage.login(config.email || '', config.password || '');
      }
      logger.success('✅ Logged in successfully.', 'AuthFixture');
      try {
        const authDir = path.dirname(authFile);
        if (!fs.existsSync(authDir)) fs.mkdirSync(authDir, { recursive: true });
        await context.storageState({ path: authFile });
      } catch (error) {
        logger.warn(\`Could not persist authentication state: \${error.message}\`, 'AuthFixture');
      }
    }

    await use(page);
  },
});

export {
  expect, logger, getViewport, getLayoutInfo, logViewportInfo,
  VIEWPORT_PRESETS, setViewportPreset, autoDetectAndSelectLayout, selectByLayout, waitOnFailure
};`)}`,

      `<h3>3. Exact Execution Order &amp; Cookies vs <code>localStorage</code> <span class="mr">(अंतर्गत कार्यपद्धती)</span></h3>
      <p>Think of <code>await use(...)</code> like a <b>sandwich</b> around your test. Here is the exact chronological order when a test runs with <code>async ({ loggedInPage })</code>:</p>
      <table>
        <tr><th>Phase</th><th>Fixture Active</th><th>What Happens</th></tr>
        <tr><td>1 (Pre)</td><td><code>autoWaitOnFailure</code></td><td>Starts automatically (<code>{ auto: true }</code>) and waits at <code>await use()</code>.</td></tr>
        <tr><td>2 (Pre)</td><td><code>logger</code></td><td>Captures <code>startTime</code> and writes <code>🧪 TEST START</code> to terminal + <code>execution.log</code>.</td></tr>
        <tr><td>3 (Pre)</td><td><code>loggedInPage</code></td><td>Attaches network interceptor, restores <code>.auth/session.json</code> (&lt; 2h) OR runs <code>LoginPage.login()</code> &amp; saves <code>storageState</code>.</td></tr>
        <tr><td>4 (Run)</td><td><b>Your <code>.spec.js</code></b></td><td>Playwright executes your test body inside <code>await use(page)</code>.</td></tr>
        <tr><td>5 (Post)</td><td><code>logger</code></td><td>Logs duration + <code>PASSED</code>/<code>FAILED</code>, attaches <code>execution.log</code> to report.</td></tr>
        <tr><td>6 (Post)</td><td><code>autoWaitOnFailure</code></td><td>If failed AND <code>WAIT_ON_FAILURE=true</code>, pauses 15s so you can inspect the browser DOM.</td></tr>
      </table>
      ${tipBox('Cookies vs localStorage (Crucial for React Apps!)', 'Many modern React apps store JWT auth tokens in <code>window.localStorage</code>, not just cookies. Restoring only cookies would still redirect you to <code>/login</code> — that is why <code>baseFixture.js</code> injects <code>origin.localStorage</code> via <code>context.addInitScript()</code> before the page renders!')}`,

      `<h3>4. How It Connects, Admission Example &amp; Mistakes to Avoid</h3>
      ${codeBlock(`[config/config.js] ──(URL, email, password)──▶ [fixtures/baseFixture.js] ──▶ [pages/loginPage.js]
                                                       │       │                    │
       ┌───────────────────────────────────────────────┘       │                    ▼
       ▼                                                       ▼             [.auth/session.json]
[utils/Logger.js]                                      [utils/testUtils.js]  (saved for 2h reuse)
(execution.log attached)                               (viewport & waitOnFailure)
       │
       ▼
[final_generalUG_loopadmission.spec.js] receives { loggedInPage } ready to use!`)}
      <h4>Practical Admission Spec Usage</h4>
      ${codeBlock(`import { test, expect } from '../../../../fixtures/baseFixture.js';

test('Run Admission Application creation loop...', async ({ loggedInPage }) => {
  const admissionPage = new AdmissionPage(loggedInPage);
  await admissionPage.navigateToAdmissionForm();
});`)}
      <h4>Suggestions &amp; Common Mistakes</h4>
      <ul>
        <li><b>Need auto-login?</b> Import from <code>baseFixture.js</code> and ask for <code>{ loggedInPage }</code>. <b>Testing login errors?</b> Use <code>{ page }</code> from <code>@playwright/test</code>.</li>
        <li><b>Changed <code>DEV_EMAIL</code> or <code>DEV_URL</code> in <code>.env</code>?</b> Delete <code>Testsuite/.auth/session.json</code>! Otherwise Playwright reuses the old user's session for up to 2 hours.</li>
        <li>Never commit <code>.auth/</code> to Git (it contains live authentication tokens).</li>
      </ul>`,
    ],
    TR: [
      [2, '.auth/', 0, 'gitignored auth cache'],
      [2, 'session.json', 1, 'cached cookies + localStorage (2h)'],
      [1, 'fixtures/', 0, ''],
      [1, 'baseFixture.js', 1, 'auto-login + logger + viewport'],
      [3, 'tests/', 0, 'uses { loggedInPage }'],
    ],
  },
];
