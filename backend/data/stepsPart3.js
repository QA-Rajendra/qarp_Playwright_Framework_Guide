const { codeBlock, tipBox } = require('./stepHelpers');

module.exports = [
  {
    id: 'step-9',
    tab: '9 Advanced',
    h: 'Step 9: Advanced Framework Features',
    sub: 'टॅग्स, नेटवर्क मॉनिटरिंग, Excel अपलोड आणि UI मोड',
    notes: [
      ['Run tagged subsets', 'Use @sanity or @smoke with --grep to avoid running 100+ tests for quick checks.'],
      ['Monitor backend APIs', 'networkInterceptor.js activates when ENABLE_NETWORK_INTERCEPTOR=true or RUNNER_PORT is set.'],
      ['Time-travel debugging', 'Use npx playwright test --ui to inspect DOM snapshots, console, and network calls per step.'],
    ],
    S: [
      {
        t: '1. Test Tags (utils/tagUtils.js)',
        m: 'टॅग्स वापरून फक्त Smoke / Sanity / Regression चालवा',
        d: 'Filter large test suites by @bvt, @sanity, @regression, @smoke, or @e2e using --grep.',
        L: [
          ['o', 'tag: [tagUtils.REGRESSION, tagUtils.SANITY]'],
          ['c', 'npx playwright test --grep "@sanity"'],
          ['c', 'npx playwright test --grep-invert "@regression"'],
          ['g', 'Targeted test subsets run in minutes'],
        ],
        T: 1,
      },
      {
        t: '2. Network Monitoring (networkInterceptor.js)',
        m: 'API / नेटवर्क मॉनिटरिंग (400/500 एरर शोधणे)',
        d: 'baseFixture.js attaches networkInterceptor automatically to forward fetch/xhr statuses and bodies.',
        L: [
          ['o', 'const isEnabled = process.env.ENABLE_NETWORK_INTERCEPTOR === "true" || !!process.env.RUNNER_PORT;'],
          ['o', 'Skips static assets: image, font, stylesheet, media'],
          ['g', 'Forwards API method, status, duration & JSON body'],
        ],
        T: 2,
      },
      {
        t: '3. UI Loop vs Bulk Excel Upload',
        m: 'UI फॉर्म लूप विरुद्ध Excel बल्क अपलोड',
        d: 'Choose between full end-to-end UI loop testing or rapid .xlsx bulk CAP admission upload.',
        L: [
          ['o', 'UI Loop   -> final_generalUG_loopadmission.spec.js (Steps 1–10 + OTP)'],
          ['o', 'Bulk XLSX -> AdmissionPage.uploadBulkCapAdmissionFile() + exceljs'],
          ['g', 'Two complementary strategies for data creation'],
        ],
        T: 3,
      },
      {
        t: '4. Playwright UI Mode & QARP Runner',
        m: 'Playwright UI मोड आणि QARP विजुअल रनर',
        d: 'Inspect DOM snapshots before/after every click with Playwright --ui or QARP visual runner.',
        L: [
          ['c', 'npx playwright test --ui'],
          ['o', 'npm run test:ui -> demo-ui-runner'],
          ['g', 'Step 9 complete! Ready for Step 10 (Capstone & Cheat Sheet)'],
        ],
        T: 4,
      },
    ],
    DX: [
      `<h3>1. Test Tags (<code>utils/tagUtils.js</code>) — Suite Filtering Strategy</h3>
      <p>When you have 100+ specs across 10 departments, running everything takes hours. Tags let your team run fast focused batches based on the release stage:</p>
      <p class="mr">शंभर टेस्ट एकत्र चालवायला खूप वेळ लागतो. टॅग्स वापरून तुम्ही फक्त महत्त्वाच्या <code>@sanity</code> किंवा <code>@smoke</code> टेस्ट निवडून चालवू शकता.</p>
      ${codeBlock(`// utils/tagUtils.js
export const tagUtils = {
  BVT: '@bvt',
  SANITY: '@sanity',
  REGRESSION: '@regression',
  SMOKE: '@smoke',
  E2E: '@e2e',
};`)}
      <table>
        <tr><th>Tag</th><th>When to Run</th><th>Typical Duration</th></tr>
        <tr><td><code>@bvt</code> / <code>@smoke</code></td><td>Every Pull Request or after a new deployment (Login + critical path check)</td><td>2–5 minutes</td></tr>
        <tr><td><code>@sanity</code></td><td>Before QA sign-off on a feature build</td><td>15–30 minutes</td></tr>
        <tr><td><code>@regression</code> / <code>@e2e</code></td><td>Nightly scheduled pipeline (full 40-loop Start-to-End ERP flows)</td><td>1+ hour</td></tr>
      </table>
      ${codeBlock(`import { tagUtils } from '../../../../utils/tagUtils.js';

test(
  'Run UG Mechanical Admission',
  { tag: [tagUtils.REGRESSION, tagUtils.SANITY] },
  async ({ loggedInPage }) => {
    // ...
  }
);`)}
      ${codeBlock(`cd Testsuite
npx playwright test --grep "@sanity"
npx playwright test --grep "@smoke|@bvt"
npx playwright test --grep-invert "@regression"`)}`,

      `<h3>2. Live API / Network Monitoring (<code>utils/networkInterceptor.js</code>)</h3>
      <p>Sometimes the UI spins forever because a backend API returned <code>500 Internal Server Error</code> or <code>400 Bad Request</code> without showing a toast. <code>networkInterceptor.js</code> listens to <code>page.on('response', ...)</code> and forwards API diagnostics to the runner UI.</p>
      <p class="mr">कधी-कधी बटण दाबूनही काम होत नाही कारण मागून API मध्ये <code>400</code> किंवा <code>500</code> एरर आलेला असतो. हे तपासण्यासाठी <code>networkInterceptor.js</code> वापरले जाते.</p>
      ${codeBlock(`const STATIC_RESOURCE_TYPES = new Set(['image', 'font', 'stylesheet', 'media']);

export async function attachNetworkInterceptor(page, runnerPort = 9319) {
  if (!page) return;
  // Fast performance gate: disabled unless ENABLE_NETWORK_INTERCEPTOR=true or RUNNER_PORT is set
  const isEnabled = process.env.ENABLE_NETWORK_INTERCEPTOR === 'true' || !!process.env.RUNNER_PORT;
  if (!isEnabled) return;

  page.on('response', async (response) => {
    const request = response.request();
    const resourceType = request.resourceType() || 'fetch';
    if (STATIC_RESOURCE_TYPES.has(resourceType)) return; // Skip heavy images/CSS/fonts
    // Captures fetch/xhr method, status, duration, headers, and JSON body...
  });
}`)}
      ${tipBox('Performance Gate & Noise Filtering', 'Two smart optimizations live here: 1) When neither <code>ENABLE_NETWORK_INTERCEPTOR=true</code> nor <code>RUNNER_PORT</code> is set, it returns immediately with zero CPU overhead; 2) <code>STATIC_RESOURCE_TYPES</code> ignores images, fonts, and CSS so only real JSON API calls (<code>fetch</code>/<code>xhr</code>) are logged.')}`,

      `<h3>3. UI Loop vs Bulk Excel Upload (<code>AdmissionPage.uploadBulkCapAdmissionFile</code>)</h3>
      <table>
        <tr><th>Criteria</th><th>UI Loop (<code>final_generalUG_loopadmission.spec.js</code>)</th><th>Bulk Excel Upload (<code>uploadBulkCapAdmissionFile</code>)</th></tr>
        <tr><td><b>How it works</b></td><td>Fills Steps 1–10 on screen for each student (<code>LOOP_COUNT=40</code>) including OTPs &amp; PDFs.<br><span class="mr">प्रत्येक विद्यार्थ्याचा पूर्ण फॉर्म UI वर भरला जातो.</span></td><td>Generates <code>.xlsx</code> via <code>exceljs</code> (<code>data/fill_cap_template.js</code>) and uploads the spreadsheet in one click.<br><span class="mr">Excel शीट तयार करून एकाच क्लिकमध्ये विद्यार्थी अपलोड करणे.</span></td></tr>
        <tr><td><b>Best used for</b></td><td>Testing real user validation, React dropdowns, InputOTP, and file uploads.</td><td>Seeding 50–100 students rapidly before testing downstream fee/exam modules.</td></tr>
        <tr><td><b>Speed</b></td><td>~45s per student</td><td>~10s for an entire batch</td></tr>
      </table>`,

      `<h3>4. Playwright UI Mode &amp; QARP Runner</h3>
      <ul>
        <li><code>.demo-ui-results/</code> and <code>.demo-playwright-run_*.mjs</code> belong to the visual runner configured in <code>package.json</code> (<code>"test:ui": "demo-ui-runner"</code>).</li>
        <li>Launch Playwright’s built-in interactive <b>Time-Travel UI Mode</b> anytime from <code>Testsuite/</code>:</li>
      </ul>
      ${codeBlock('cd Testsuite\nnpx playwright test --ui')}
      <h4>Why Developers Love <code>--ui</code> Mode</h4>
      <ul>
        <li><b>Time-travel scrubbing:</b> Click any action (like Step 4 OTP) to see the exact interactive DOM snapshot <i>before</i> and <i>after</i> that click.</li>
        <li><b>Watch Mode (👁️ icon):</b> Automatically re-runs your spec the instant you edit and save a Page Object or test file in VS Code.</li>
        <li><b>Console &amp; Network tabs:</b> Inspect API JSON responses side-by-side with the screenshot of every step.</li>
      </ul>`,
    ],
    TR: [
      [4, '.demo-ui-results/', 0, 'demo-ui-runner output'],
      [3, 'data/fill_cap_template.js', 0, 'exceljs bulk template generator'],
      [3, 'pages/admissionPage.js', 0, 'uploadBulkCapAdmissionFile()'],
      [2, 'utils/networkInterceptor.js', 0, 'captures fetch/xhr API responses'],
      [1, 'utils/tagUtils.js', 0, '@bvt, @sanity, @regression, @smoke, @e2e'],
    ],
  },
  {
    id: 'step-10',
    tab: '10 Capstone',
    h: 'Step 10 (Capstone): Hands-On Practice & Daily QA Cheat Sheet',
    sub: 'प्रत्यक्ष सराव आणि संपूर्ण मार्गदर्शक',
    notes: [
      ['Close the assertion gap', 'Call expect(admissionPage.dteAppNumberInput).toBeVisible() right after submitApplication().'],
      ['Practice 30-line template', 'Use practice_admission_check.spec.js with tagUtils.SMOKE to verify Step 1 → Step 2 quickly.'],
      ['Bookmark the cheat sheet', 'Keep the 9 essential commands and 8 .env overrides handy for daily QA & interviews.'],
    ],
    S: [
      {
        t: '1. Upgrade Loop Spec with expect()',
        m: 'अ‍ॅडमिशन टेस्टमध्ये expect तपासणी जोडा',
        d: 'Verify submission completed and Back to Form restored Step 1 cleanly for the next iteration.',
        L: [
          ['o', 'await admissionPage.submitApplication();'],
          ['g', 'await expect(admissionPage.dteAppNumberInput).toBeVisible({ timeout: 10_000 });'],
        ],
        T: 1,
      },
      {
        t: '2. 30-Line Practice Spec Template',
        m: 'नवीन सराव टेस्ट लिहिण्याचा साचा',
        d: 'Write a clean beginner test verifying Step 1 transitions to Step 2 Place of Birth.',
        L: [
          ['c', 'New-Item -Path tests\\StartToEnd\\demo_mechanical_department\\admission\\practice_admission_check.spec.js -ItemType File -Force'],
          ['o', 'await admissionPage.fillStep1BasicDetails(data, departmentMeta.programName);'],
          ['g', 'await expect(admissionPage.placeOfBirthInput).toBeVisible({ timeout: 10_000 });'],
        ],
        T: 2,
      },
      {
        t: '3. Daily QA Commands & .env Cheat Sheet',
        m: 'दररोज कामासाठी कमांड्स आणि .env सेटिंग्ज',
        d: 'Reference the most-used Playwright CLI commands and PowerShell .env overrides.',
        L: [
          ['c', 'npx eslint tests/.../final_generalUG_loopadmission.spec.js'],
          ['c', 'npx playwright test --list ...'],
          ['c', '$env:LOOP_COUNT="1"; npx playwright test ... --headed'],
          ['c', 'npm run report:custom'],
          ['g', '4-step verification checklist complete'],
        ],
        T: 3,
      },
      {
        t: '4. Complete 10-Step Framework Map',
        m: '१० पायऱ्यांचा संपूर्ण नकाशा',
        d: 'Review how every folder from Step 1 to Step 10 connects into one cohesive automation suite.',
        L: [
          ['o', 'Steps 1–4: Config, .env, utils/, baseFixture.js'],
          ['o', 'Steps 5–7: POM, Spec + Assertions, Reports & Debugging'],
          ['o', 'Steps 8–10: Department Scaling, CI/CD, Tags, Practice'],
          ['g', 'Ready for Step 11 (Build a new test from scratch with codegen!)'],
        ],
        T: 3,
      },
    ],
    DX: [
      `<h3>1. Hands-On Exercise Option A: Add <code>expect</code> to <code>final_generalUG_loopadmission.spec.js</code></h3>
      <p>Remember in Step 6, <code>expect</code> was imported on line 1, but never called inside the loop! Without an assertion, a test only proves no click threw an error — adding <code>expect</code> proves the form actually submitted and reset cleanly.</p>
      <p class="mr"><code>submitApplication()</code> नंतर फॉर्म खरंच सबमिट होऊन पुढच्या विद्यार्थ्यासाठी Step 1 पुन्हा उघडले का हे तपासण्यासाठी <code>expect</code> जोडा.</p>
      ${codeBlock(`    // --- STEP 9-10 & Submission: Declaration & Final Submit ---
    console.log('  -> Submitting Final Form...');
    await admissionPage.submitApplication();

    // Verify Step 1 DTE input is visible again (proves submission finished & Back to Form worked)
    await expect(admissionPage.dteAppNumberInput).toBeVisible({ timeout: 10_000 });`)}
      ${tipBox('What happens if submission fails with a server validation toast', 'If Step 10 fails to submit, the modal stays on Step 10 and <b>Back to Form</b> never appears. After 10 seconds, <code>expect(dteAppNumberInput).toBeVisible()</code> automatically fails the test on that exact iteration and saves a screenshot!')}`,

      `<h3>2. Option B: Build a Practice Spec From Scratch (30-Line Template)</h3>
      <p>Create <code>Testsuite/tests/StartToEnd/demo_mechanical_department/admission/practice_admission_check.spec.js</code>:</p>
      ${codeBlock(`import { test, expect } from '../../../../fixtures/baseFixture.js';
import config from '../../../../config/env.js';
import { AdmissionPage } from '../../../../pages/admissionPage.js';
import { generateAdmissionData } from '../../../../utils/dataGenerator.js';
import { departmentMeta } from '../mechanicalData.js';
import { tagUtils } from '../../../../utils/tagUtils.js';

test.describe('Practice UG Mechanical Admission Suite', () => {
  test(
    'TC-PRAC-001 Fill Step 1 and verify Step 2 opens',
    { tag: [tagUtils.SMOKE] },
    async ({ loggedInPage }) => {
      const admissionPage = new AdmissionPage(loggedInPage);
      const data = generateAdmissionData();

      await admissionPage.navigateToAdmissionForm();
      await expect(admissionPage.dteAppNumberInput).toBeVisible({ timeout: 10_000 });

      await admissionPage.fillStep1BasicDetails(data, departmentMeta.programName);

      // Verify Step 2 field ("Place of Birth *") became visible!
      await expect(admissionPage.placeOfBirthInput).toBeVisible({ timeout: 10_000 });
      console.log(\`✅ Verified Step 1 → Step 2 for \${data.firstName} (OTP: \${config.staticOtp})\`);
    }
  );
});`)}
      <h4>How It Executes at Runtime</h4>
      <ol>
        <li><code>baseFixture.js</code> logs in (or restores <code>.auth/session.json</code>) and provides <code>loggedInPage</code>.</li>
        <li><code>generateAdmissionData()</code> generates a fresh Indian student + mobile + email + DTE number.</li>
        <li><code>fillStep1BasicDetails()</code> fills Step 1, verifies student OTP via <code>config.staticOtp</code>, picks DOB via <code>config.dateButton</code>, and clicks <b>Step 2</b>.</li>
        <li><code>expect(placeOfBirthInput).toBeVisible()</code> confirms Step 2 actually loaded!</li>
      </ol>
      ${codeBlock(`cd Testsuite
npx eslint tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js
npx playwright test --list tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js
$env:LOOP_COUNT="1"; npx playwright test tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js --headed
npm run report:custom`)}`,

      `<h3>3. Daily QA Cheat Sheet — Essential Commands &amp; <code>.env</code> Overrides</h3>
      <table>
        <tr><th>Goal <span class="mr">(काय करायचे आहे?)</span></th><th>Command (run inside <code>Testsuite/</code>)</th></tr>
        <tr><td>List all tests without running</td><td><code>npx playwright test --list</code></td></tr>
        <tr><td>Run 1 spec with visible browser</td><td><code>npx playwright test &lt;file.spec.js&gt; --headed</code></td></tr>
        <tr><td>Step-by-step live debugger</td><td><code>npx playwright test &lt;file.spec.js&gt; --debug</code></td></tr>
        <tr><td>Interactive time-travel UI mode</td><td><code>npx playwright test --ui</code></td></tr>
        <tr><td>Run only <code>@sanity</code> tagged tests</td><td><code>npx playwright test --grep "@sanity"</code></td></tr>
        <tr><td>Open Custom HTML Report</td><td><code>npm run report:custom</code></td></tr>
        <tr><td>Open Playwright HTML Report</td><td><code>npx playwright show-report reports/results</code></td></tr>
        <tr><td>Open Allure Report</td><td><code>npm run allure:serve</code></td></tr>
        <tr><td>Check ESLint on framework &amp; tests</td><td><code>npm run validate</code> or <code>npx eslint &lt;file.spec.js&gt;</code></td></tr>
      </table>
      <h4><code>.env</code> &amp; Terminal Overrides</h4>
      <table>
        <tr><th>Variable</th><th>Default</th><th>What It Controls</th></tr>
        <tr><td><code>DATE_BUTTON</code></td><td><code>"Tuesday, December 1st,"</code></td><td>Calendar date button across all tests (update monthly).</td></tr>
        <tr><td><code>LOOP_COUNT</code></td><td><code>40</code></td><td>Number of students created in loop admission spec.</td></tr>
        <tr><td><code>STATIC_OTP</code></td><td><code>123456</code></td><td>Static OTP bypass code for phone/email verification.</td></tr>
        <tr><td><code>SLOWMO</code></td><td><code>1000</code></td><td>Action delay in ms (<code>0</code> = fast, <code>1000</code> = easy to watch).</td></tr>
        <tr><td><code>VIDEO_MODE</code></td><td><code>on</code></td><td><code>'on'</code>, <code>'retain-on-failure'</code>, or <code>'off'</code>.</td></tr>
        <tr><td><code>TEST_ENV</code></td><td><code>dev</code></td><td>Switches <code>config/env.js</code> between <code>dev</code> and <code>qa</code>.</td></tr>
        <tr><td><code>FAST_MODE</code></td><td><i>(env flag)</i></td><td><code>$env:FAST_MODE="true"</code> shrinks <code>WaitUtils.pause</code> delays to <code>50ms</code>.</td></tr>
        <tr><td><code>WAIT_ON_FAILURE</code></td><td><i>(env flag)</i></td><td><code>$env:WAIT_ON_FAILURE="true"</code> pauses 15s on failure for inspection.</td></tr>
      </table>`,

      `<h3>4. Your 10-Step Framework Map &amp; Quick Decision Guide <span class="mr">(10 पायऱ्यांचा नकाशा)</span></h3>
      <ol>
        <li><b>Step 1:</b> Project setup (<code>package.json</code>, <code>playwright.config.js</code>, <code>.gitignore</code>)</li>
        <li><b>Step 2:</b> Central config (<code>.env</code>, <code>config/env.js</code>, <code>config/config.js</code>)</li>
        <li><b>Step 3:</b> Reusable utilities (<code>Logger.js</code>, <code>WaitUtils.js</code>, <code>dataGenerator.js</code>, <code>dateSelect.js</code>)</li>
        <li><b>Step 4:</b> Auto-login &amp; Pre/Post lifecycle (<code>fixtures/baseFixture.js</code>)</li>
        <li><b>Step 5:</b> Page Object Model (<code>BasePage.js</code>, <code>loginPage.js</code>, <code>admissionPage.js</code>)</li>
        <li><b>Step 6:</b> Writing tests + assertions + cleanup (<code>final_generalUG_loopadmission.spec.js</code>, <code>VerificationUtils.js</code>, <code>CleanupManager.js</code>)</li>
        <li><b>Step 7:</b> Reports, logs &amp; debugging (<code>CustomHTMLReporter.js</code>, <code>globalTeardown.js</code>, <code>reports/logs/</code>)</li>
        <li><b>Step 8:</b> Scaling across departments + <code>beforeEach</code>/<code>afterEach</code> + ESLint + GitHub Actions CI</li>
        <li><b>Step 9:</b> Tags (<code>tagUtils.js</code>), API monitoring (<code>networkInterceptor.js</code>), Bulk Excel, &amp; UI Mode</li>
        <li><b>Step 10:</b> Practice exercise, assertions &amp; daily cheat sheet</li>
      </ol>
      ${tipBox('Quick Decision Guide', 'Want to watch actions live? Add <code>--headed</code>. Need to pause &amp; inspect a locator? Add <code>--debug</code>. Want fast smoke feedback? Set <code>$env:LOOP_COUNT="1"; $env:FAST_MODE="true"</code>. Ready to automate a brand-new screen? Go to <b>Step 11 (Codegen)</b>!')}`,
    ],
    TR: [
      [3, 'reports/custom/index.html', 0, 'npm run report:custom'],
      [1, 'final_generalUG_loopadmission.spec.js', 0, 'expect(dteAppNumberInput).toBeVisible()'],
      [2, 'practice_admission_check.spec.js', 0, '30-line @smoke template'],
      [3, '.env', 0, 'DATE_BUTTON, LOOP_COUNT, SLOWMO'],
    ],
  },
  {
    id: 'step-11',
    tab: '11 Codegen',
    h: 'Step 11: Building a New Test From Scratch (codegen → POM → Spec)',
    sub: 'नवीन मॉड्यूल अ‍ॅटोमेशनची पद्धत (Codegen पासून Spec पर्यंत)',
    notes: [
      ['Never keep raw codegen', 'Always move recorded selectors into a BasePage subclass inside pages/.'],
      ['Reuse .auth/session.json', 'Use --load-storage=.auth/session.json with codegen to skip manual login while recording.'],
      ['Verify toast or table', 'Always end new tests with an expect(...) check on a toast or saved table row.'],
    ],
    S: [
      {
        t: '1. Phase A: Record with Playwright Codegen',
        m: 'codegen वापरून लोकेटर्स रेकॉर्ड करणे',
        d: 'Launch Playwright Recorder against the login URL (or load saved auth state) to capture accurate locators.',
        L: [
          ['c', 'cd Testsuite'],
          ['c', 'npx playwright codegen https://demo-erp.example.com/login'],
          ['o', "await page.getByRole('textbox', { name: 'Notice Title *' }).fill('Exam Schedule');"],
          ['o', "await page.getByRole('button', { name: 'Save Notice' }).click();"],
          ['g', 'Raw locators captured without guessing XPaths'],
        ],
        T: 1,
      },
      {
        t: '2. Phase B: Refactor into pages/noticePage.js',
        m: 'pages/noticePage.js तयार करणे (POM)',
        d: 'Move locators into constructor(page), inherit WaitUtils via BasePage, and reuse getDateButtonLocator.',
        L: [
          ['c', 'New-Item -Path pages\\noticePage.js -ItemType File -Force'],
          ['o', 'export class NoticePage extends BasePage'],
          ['o', 'await getDateButtonLocator(this.page, dateButtonName).click();'],
          ['o', 'await expect(this.toastMsg).toBeVisible({ timeout: 10_000 });'],
          ['g', 'Clean Page Object ready'],
        ],
        T: 2,
      },
      {
        t: '3. Phase C & D: Clean Spec, Lint & Run',
        m: 'स्वच्छ .spec.js लिहून तपासणी व रन',
        d: 'Import { test } from baseFixture.js, generate a dynamic title, lint with ESLint, and run --headed.',
        L: [
          ['c', 'npx eslint pages/noticePage.js tests/Regression/notice.spec.js'],
          ['c', 'npx playwright test --list tests/Regression/notice.spec.js'],
          ['c', 'npx playwright test tests/Regression/notice.spec.js --headed'],
          ['c', 'npm run report:custom'],
          ['g', 'New module automated end-to-end!'],
        ],
        T: 3,
      },
      {
        t: '4. Raw Codegen vs Clean Framework',
        m: 'कच्चा कोड विरुद्ध स्वच्छ फ्रेमवर्क कोड',
        d: 'Compare fragile recorded scripts against maintainable Testsuite POM architecture.',
        L: [
          ['o', 'Hardcoded login       -> baseFixture.js { loggedInPage }'],
          ['o', 'Hardcoded date        -> config.dateButton + dateSelect.js'],
          ['o', 'Raw .click()          -> BasePage.click() -> WaitUtils.smartClick()'],
          ['g', 'Duplicate title       -> Notice_${Date.now()} + expect(toast)'],
        ],
        T: 3,
      },
    ],
    DX: [
      `<h3>1. Phase A: Record Locators Using <code>codegen</code> <span class="mr">(लोकेटर्स रेकॉर्ड करणे)</span></h3>
      <p>Guessing CSS/XPath selectors by hand wastes time and breaks easily. Even <code>admissionPage.js</code> and <code>facultyPage.js</code> used Playwright Recorder (<code>codegen</code>) to discover working locators!</p>
      <p class="mr">हाताने XPath शोधण्यात खूप वेळ जातो आणि एरर येतात. <code>npx playwright codegen</code> वापरून तुम्ही ब्राउझरमध्ये जसे क्लिक कराल तसा कोड Playwright आपोआप तयार करून देतो.</p>
      ${codeBlock('cd Testsuite\nnpx playwright codegen https://demo-erp.example.com/login')}
      ${tipBox('Pro Tip: Skip Login While Recording', 'If <code>.auth/session.json</code> already exists, run <code>npx playwright codegen --load-storage=.auth/session.json https://demo-erp.example.com/</code> so Codegen opens straight onto your authenticated dashboard! You can also click the <b>Pick Locator</b> target icon in the Inspector to test selectors live without recording clicks.')}
      <h4>Example of Raw Codegen Output (कच्चा रेकॉर्ड केलेला कोड):</h4>
      ${codeBlock(`await page.getByRole('textbox', { name: 'Notice Title *' }).fill('Exam Schedule');
await page.getByRole('combobox', { name: 'Publish Date' }).click();
await page.getByRole('button', { name: 'Tuesday, December 1st,' }).click();
await page.getByRole('button', { name: 'Save Notice' }).click();`)}
      <p><i>Notice: raw codegen mixes hardcoded dates and titles straight into one script — NEVER leave raw codegen directly in your final project!</i></p>`,

      `<h3>2. Phase B: Convert Raw Codegen Into a Clean Page Object (<code>pages/noticePage.js</code>)</h3>
      <p>Move locators into <code>constructor(page)</code>, reuse <code>BasePage</code> &amp; <code>getDateButtonLocator</code>, and accept dynamic parameters:</p>
      ${codeBlock(`// Testsuite/pages/noticePage.js
import { expect } from '@playwright/test';
import { BasePage } from './BasePage.js';
import config from '../config/env.js';
import { getDateButtonLocator } from '../utils/dateSelect.js';

export class NoticePage extends BasePage {
  constructor(page) {
    super(page);
    this.titleInput = page.getByRole('textbox', { name: 'Notice Title *' });
    this.publishDateCombobox = page.getByRole('combobox', { name: 'Publish Date' });
    this.saveBtn = page.getByRole('button', { name: 'Save Notice' });
    this.toastMsg = page.locator('[data-sonner-toast] [data-title]').first();
  }

  async createNotice(title, dateButtonName = config.dateButton) {
    await this.fill(this.titleInput, title);           // Uses WaitUtils.smartFill via BasePage
    await this.click(this.publishDateCombobox);        // Uses WaitUtils.smartClick via BasePage
    await getDateButtonLocator(this.page, dateButtonName).click(); // Reads DATE_BUTTON from .env!
    await this.click(this.saveBtn);
  }

  async expectNoticeSaved() {
    await expect(this.toastMsg).toBeVisible({ timeout: 10_000 });
  }
}`)}
      <ul>
        <li><b>Business-level methods:</b> Notice <code>createNotice(title, dateButtonName)</code> wraps the 4 micro-clicks into one clean reusable action, keeping the <code>.spec.js</code> readable.</li>
        <li><b>Toast locator pattern:</b> <code>[data-sonner-toast] [data-title]</code> matches shadcn/Sonner notification toasts reliably.</li>
      </ul>`,

      `<h3>3. Phase C &amp; D: Clean <code>.spec.js</code>, Validate &amp; Run</h3>
      ${codeBlock(`// tests/Regression/notice.spec.js
import { test } from '../../fixtures/baseFixture.js';
import { NoticePage } from '../../pages/noticePage.js';
import { tagUtils } from '../../utils/tagUtils.js';

test(
  'TC-NTC-001 Create new notice with dynamic title and configured date',
  { tag: [tagUtils.SMOKE] },
  async ({ loggedInPage }) => {
    const noticePage = new NoticePage(loggedInPage);
    const uniqueTitle = \`Notice_\${Date.now()}\`;

    await noticePage.createNotice(uniqueTitle);
    await noticePage.expectNoticeSaved();
  }
);`)}
      ${tipBox('Test Independence Principle', 'Using <code>`Notice_${Date.now()}`</code> guarantees that running this test 10 times in a row (or simultaneously across dev &amp; QA) never collides with an existing notice title from the previous run!')}
      ${codeBlock(`cd Testsuite
npx eslint pages/noticePage.js tests/Regression/notice.spec.js
npx playwright test --list tests/Regression/notice.spec.js
npx playwright test tests/Regression/notice.spec.js --headed
npm run report:custom`)}`,

      `<h3>4. Raw Codegen vs Clean Framework Code</h3>
      <table>
        <tr><th>Raw Codegen Output</th><th>Clean Framework Code (<code>Testsuite</code> Style)</th></tr>
        <tr><td>Hardcoded login steps in every file</td><td>Handled once in <code>fixtures/baseFixture.js</code> (<code>{ loggedInPage }</code>)</td></tr>
        <tr><td>Hardcoded <code>'Tuesday, December 1st,'</code></td><td>Reads <code>config.dateButton</code> via <code>utils/dateSelect.js</code></td></tr>
        <tr><td>Raw <code>.click()</code> without visibility wait</td><td>Uses <code>BasePage.click()</code> → <code>WaitUtils.smartClick()</code></td></tr>
        <tr><td>Duplicate <code>'Exam Schedule'</code> fails on run #2</td><td>Dynamic <code>\`Notice_\${Date.now()}\`</code> or <code>faker</code></td></tr>
        <tr><td>No <code>expect(...)</code> validation</td><td>Ends with <code>expect(...)</code> check on toast or table row</td></tr>
      </table>`,
    ],
    TR: [
      [1, 'pages/', 0, ''],
      [1, 'BasePage.js', 1, 'inherited click/fill/wait'],
      [2, 'noticePage.js', 1, 'refactored codegen POM'],
      [3, 'tests/Regression/notice.spec.js', 0, '@smoke spec + expectNoticeSaved'],
      [3, 'utils/dateSelect.js', 0, 'config.dateButton'],
    ],
  },
  {
    id: 'step-12',
    tab: '12 Interview Q&A',
    h: 'Step 12: Playwright Framework Interview Q&A',
    sub: 'मुलाखतीसाठी महत्त्वाचे प्रश्न आणि उत्तरे (English + Marathi)',
    notes: [
      ['Explain with real files', 'Always reference real examples from Testsuite: BasePage, baseFixture.js, InputOTP, CustomHTMLReporter.'],
      ['Know why, not just what', 'Interviewers ask why workers: 1, why storageState, and why pressSequentially() over .fill().'],
      ['Practice 60s pitch', 'Walk through .env → baseFixture → POM → spec → globalTeardown clearly in under a minute.'],
    ],
    S: [
      {
        t: '1. POM, BasePage & Lazy Locators',
        m: 'POM आणि BasePage वरील प्रश्न',
        d: 'Explain why Page Objects separate selectors from tests, and how Playwright lazy locators work in constructor().',
        L: [
          ['o', 'Q: Why store locators in constructor(page)?'],
          ['g', 'A: Playwright locators are lazy — no DOM query until .click() or .fill(), avoiding StaleElementReference!'],
          ['o', 'Q: How does BasePage reduce duplication?'],
          ['g', 'A: LoginPage extends BasePage and routes click/fill through WaitUtils.smartClick & smartFill.'],
        ],
        T: 1,
      },
      {
        t: '2. Custom Fixtures & Session Caching',
        m: 'baseFixture.js आणि storageState वरील प्रश्न',
        d: 'Explain how test.extend({ loggedInPage }) avoids repeating UI login and restores cookies + localStorage.',
        L: [
          ['o', 'Q: How does await use(page) work in baseFixture.js?'],
          ['g', 'A: Above use() = pre-test setup/auth; below use() = post-test duration logging & log attachment.'],
          ['o', 'Q: How do you avoid logging in 50 times?'],
          ['g', 'A: context.storageState() saves cookies + localStorage to .auth/session.json (reused for 2h).'],
        ],
        T: 2,
      },
      {
        t: '3. Smart Waits, InputOTP & Dynamic Data',
        m: 'WaitUtils, OTP आणि Faker डेटा वरील प्रश्न',
        d: 'Explain pressSequentially() for React shadcn/ui OTP inputs, auto-waiting vs waitForTimeout, and Faker uniqueness.',
        L: [
          ['o', 'Q: Why did .fill() fail on the OTP input?'],
          ['g', 'A: shadcn/ui InputOTP listens to per-digit keydown events -> pressSequentially(otp, { delay: 100 }).'],
          ['o', 'Q: How do you prevent duplicate email/PAN errors in 40 loops?'],
          ['g', 'A: fakerEN_IN + Date.now() timestamp emails + PAN regex in utils/dataGenerator.js.'],
        ],
        T: 3,
      },
      {
        t: '4. Assertions, Reporters & Debugging',
        m: 'Assertions, रिपोर्टर्स आणि डीबगिंग प्रश्न',
        d: 'Compare hard expect vs expect.soft, explain globalTeardown, and walk through debugging a failed loop.',
        L: [
          ['o', 'Q: How do you debug a failure in Loop #15 of 40?'],
          ['g', 'A: Check error.log -> Custom HTML screenshot/video -> re-run with LOOP_COUNT=1 --headed --debug.'],
          ['o', 'Q: How do you keep reports from filling disk?'],
          ['g', 'A: globalTeardown.js runs CleanupManager.purgeStaleReports(5).'],
        ],
        T: 4,
      },
      {
        t: '5. Scenario-Based Troubleshooting Questions',
        m: 'प्रत्यक्ष परिस्थितीवर आधारित मुलाखतीचे प्रश्न',
        d: 'Answer tricky real-world QA scenarios: silent 500 API errors, month-change failures, and React SPA networkidle hangs.',
        L: [
          ['o', 'Scenario: Spinner never stops after clicking Submit — no JS crash'],
          ['g', 'Answer: Enable ENABLE_NETWORK_INTERCEPTOR=true / check Trace Network tab for 400/500 API responses!'],
          ['o', 'Scenario: Test passes locally but fails on the 1st of the new month'],
          ['g', 'Answer: Update DATE_BUTTON in .env or use allowAnyWeekday matching in dateSelect.js!'],
        ],
        T: 4,
      },
      {
        t: '6. 60-Second Architecture Pitch',
        m: '६० सेकंदांत संपूर्ण फ्रेमवर्क समजावून सांगण्याची पद्धत',
        d: 'Deliver a crisp, structured explanation of the entire Testsuite architecture when asked "Tell me about your framework".',
        L: [
          ['o', '1. Config Layer: .env + config/env.js (dev/qa, OTP, DATE_BUTTON, LOOP_COUNT)'],
          ['o', '2. Core Engine: baseFixture.js (storageState 2h auth + Logger + networkInterceptor)'],
          ['o', '3. POM + Data: BasePage -> AdmissionPage + fakerEN_IN dataGenerator'],
          ['g', '4. Reporting + CI: CustomHTMLReporter, Allure, ESLint, globalTeardown'],
        ],
        T: 4,
      },
    ],
    DX: [
      `<h3>1. POM, <code>BasePage</code> &amp; Lazy Locators <span class="mr">(POM वरील मुलाखतीचे प्रश्न)</span></h3>
      <ul>
        <li><b>Q1: Why do you use Page Object Model (POM) in Playwright?</b><br>
        POM separates business steps in <code>.spec.js</code> from UI selectors in <code>pages/</code>. When a button label like <i>"Submit form and continue"</i> changes, we update 1 line in <code>admissionPage.js</code> instead of every department spec.<br>
        <span class="mr">मराठीत: बटणाचे नाव बदलल्यास फक्त <code>pages/</code> मधील १ ओळ बदलावी लागते, सर्व टेस्ट फाइल्स बदलाव्या लागत नाहीत.</span></li>
        <li><b>Q2: Why do Playwright locators in <code>constructor(page)</code> not throw <i>StaleElementReferenceException</i>?</b><br>
        Playwright <code>Locator</code> objects are <b>lazy</b> — storing <code>this.dteAppNumberInput = page.getByRole(...)</code> does not query the DOM immediately; it re-evaluates fresh on every <code>.click()</code>, <code>.fill()</code>, or <code>expect()</code>.</li>
        <li><b>Q3: Why create <code>BasePage.js</code>?</b><br>
        <code>BasePage</code> centralizes common wrappers (<code>click</code>, <code>fill</code>, <code>waitForVisible</code>, <code>pause</code>) routed through <code>WaitUtils</code> so subclasses like <code>LoginPage</code> stay clean and consistent.</li>
      </ul>
      ${tipBox('Pro Follow-up Tip', 'Mention Playwright\'s locator priority: <code>getByRole()</code> &amp; <code>getByLabel()</code> first, keeping brittle XPaths as a last resort.')}`,

      `<h3>2. Custom Fixtures (<code>baseFixture.js</code>) &amp; <code>storageState</code></h3>
      <ul>
        <li><b>Q4: What is a Playwright Fixture and how does <code>await use(...)</code> work?</b><br>
        Think of <code>await use()</code> as a setup/teardown boundary inside <code>test.extend(...)</code>: code <b>above</b> runs before the test (logging start, attaching network interceptor, restoring auth), and code <b>below</b> runs after the test finishes (logging pass/fail duration and attaching <code>execution.log</code>).</li>
        <li><b>Q5: How do you handle authentication efficiently across 50 tests?</b><br>
        Our <code>loggedInPage</code> fixture saves cookies and <code>localStorage</code> via <code>context.storageState({ path: '.auth/session.json' })</code> and reuses that state if younger than 2 hours — restoring <code>localStorage</code> JWT tokens via <code>context.addInitScript()</code> and verifying it doesn't redirect back to <code>/login</code>.</li>
        <li><b>Q6: When should a test use <code>{ page }</code> instead of <code>{ loggedInPage }</code>?</b><br>
        When testing negative login cases (invalid credentials in <code>login.spec.js</code>) where the browser must start logged out.</li>
      </ul>
      ${tipBox('Marathi Summary', '<code>baseFixture.js</code> मधील <code>loggedInPage</code> मुळे ५० टेस्टसाठी ५० वेळा लॉगिन करावे लागत नाही — सेशन २ तासांसाठी सेव्ह राहते.')}`,

      `<h3>3. Smart Waits, <code>InputOTP</code> &amp; Dynamic Data</h3>
      <ul>
        <li><b>Q7: Why avoid <code>page.waitForTimeout()</code> and how does <code>WaitUtils</code> help?</b><br>
        Fixed sleeps slow tests down and still flake on slow networks. Playwright auto-waits for actionability, and <code>WaitUtils.smartClick</code> / <code>smartFill</code> explicitly wait for visibility, scroll into view, and respect <code>FAST_MODE=true</code> without crashing if a tab closes.</li>
        <li><b>Q8: Why did you use <code>pressSequentially()</code> instead of <code>.fill()</code> for OTP?</b><br>
        React <code>shadcn/ui InputOTP</code> listens for individual keyboard <code>keydown</code> events per digit. <code>.fill('123456')</code> sets the value directly and leaves <i>Verify OTP</i> disabled, whereas <code>otpInput.pressSequentially(otp, { delay: 100 })</code> simulates real typing.</li>
        <li><b>Q9: How do you handle dynamic month changes &amp; 40-loop uniqueness?</b><br>
        Calendar day labels come from <code>DATE_BUTTON</code> in <code>.env</code> via <code>utils/dateSelect.js</code> (with <code>allowAnyWeekday</code> fallback for past DOB years). Student records come from <code>dataGenerator.js</code> using <code>fakerEN_IN</code> + <code>Date.now()</code> timestamps + strict PAN regex.</li>
      </ul>`,

      `<h3>4. Assertions, Reporters &amp; Real-World Debugging</h3>
      <ul>
        <li><b>Q10: Why set <code>workers: 1</code> in <code>playwright.config.js</code> for ERP flows?</b><br>
        Start-to-End ERP modules share sequential dependencies (Program → Faculty → Courses → Admission) and shared admin accounts; running sequentially with <code>workers: 1</code> avoids race conditions and data collisions.</li>
        <li><b>Q11: What is the difference between <code>expect()</code> and <code>expect.soft()</code>?</b><br>
        <code>expect()</code> fails and stops the test immediately on mismatch; <code>expect.soft()</code> records the failure and continues checking remaining assertions so you see all broken fields in one run.</li>
        <li><b>Q12: Walk through how you debug a failed admission loop.</b><br>
        1) Read the first <code>Error:</code> line in <code>reports/logs/error.log</code> for the exact locator &amp; file line. 2) Open <code>reports/custom/index.html</code> (<code>npm run report:custom</code>) to inspect the failure screenshot &amp; video. 3) Reproduce fast with <code>$env:LOOP_COUNT="1"; $env:WAIT_ON_FAILURE="true"</code> and <code>--headed</code> or <code>--debug</code>.</li>
      </ul>`,

      `<h3>5. Scenario-Based Troubleshooting Questions <span class="mr">(प्रत्यक्ष परिस्थितीवरील प्रश्न)</span></h3>
      <ul>
        <li><b>Scenario 1: You click Submit and the page spins forever without crashing. How do you find the root cause?</b><br>
        Enable <code>ENABLE_NETWORK_INTERCEPTOR=true</code> (or open the Playwright Trace Network tab) to see if an API call returned <code>400</code>/<code>500</code> silently without rendering a UI error message.</li>
        <li><b>Scenario 2: All tests passed last week, then suddenly fail on the 1st of the new month at the Date Picker. Why?</b><br>
        React DayPicker uses full weekday + month aria-labels (e.g., <code>"Tuesday, December 1st,"</code>). We update <code>DATE_BUTTON</code> once in <code>.env</code>, and <code>dateSelect.js</code> updates every spec automatically.</li>
        <li><b>Scenario 3: <code>waitForLoadState('networkidle')</code> hangs for 20 seconds on a page that already looks loaded. How did you fix it?</b><br>
        In <code>WaitUtils.waitForPageLoad</code>, we wait for <code>domcontentloaded</code> first and cap <code>networkidle</code> at <code>2000ms</code> with <code>.catch(() => {})</code> so background analytics sockets never block execution.</li>
      </ul>`,

      `<h3>6. Your 60-Second Architecture Pitch <span class="mr">(मुलाखतीतील १ मिनिटाचे उत्तर)</span></h3>
      <p>When an interviewer says <i>"Tell me about the Playwright automation framework you built"</i>, deliver these 4 crisp points:</p>
      <ol>
        <li><b>Centralized Multi-Env Config:</b> <i>"We manage dev/qa URLs, credentials, OTP bypass, monthly date buttons, and loop counts cleanly in <code>.env</code> validated through <code>config/env.js</code>."</i></li>
        <li><b>Custom Fixtures &amp; Fast Auth:</b> <i>"We extend Playwright's <code>test</code> in <code>baseFixture.js</code> to cache cookies + localStorage tokens in <code>.auth/session.json</code> for 2 hours, attach network interceptors, and log execution times."</i></li>
        <li><b>Scalable POM &amp; Faker Data:</b> <i>"Every screen inherits shared smart waits from <code>BasePage</code> via <code>WaitUtils</code>, and <code>dataGenerator.js</code> uses <code>fakerEN_IN</code> + timestamps so 40-student admission loops run with zero collisions across multiple departments."</i></li>
        <li><b>Observability &amp; Quality Gates:</b> <i>"ESLint + <code>playwright-plugin</code> block <code>test.only</code>, <code>CustomHTMLReporter</code> + Allure capture screenshots/videos/logs, and <code>globalTeardown.js</code> prunes stale reports automatically."</i></li>
      </ol>
      ${tipBox('Marathi Confidence Booster', 'वरील ४ मुद्दे तुमच्या खऱ्या प्रोजेक्ट कोडशी जोडलेले आहेत — मुलाखतीत कोणताही प्रश्न विचारल्यास थेट फाइलचे नाव (<code>baseFixture.js</code>, <code>WaitUtils.js</code>, <code>admissionPage.js</code>) सांगून उत्तर द्या!')}`,
    ],
    TR: [
      [2, 'fixtures/baseFixture.js', 0, 'await use() + .auth/session.json'],
      [1, 'pages/BasePage.js', 0, 'POM + lazy locators'],
      [4, 'reports/custom/index.html', 0, 'screenshots + videos + traces'],
      [3, 'utils/dataGenerator.js', 0, 'fakerEN_IN + Date.now()'],
      [5, 'utils/networkInterceptor.js', 0, 'silent 4xx/5xx API debug'],
      [3, 'utils/WaitUtils.js', 0, 'smartClick + FAST_MODE'],
      [6, '.env -> fixtures -> POM -> reports', 0, '60s architecture summary'],
    ],
  },
  {
    id: 'step-13',
    tab: '13 Revision',
    h: '12-Step Framework Short Revision & Starter Blueprint',
    sub: 'संपूर्ण १२ पायऱ्यांची झटपट उजळणी, ५ फाईल्सचा साचा आणि MP3 ऑडिओ',
    notes: [
      ['Use the 5-file starter', 'New small projects only need .env, playwright.config.js, baseFixture.js, loginPage.js, and sample.spec.js.'],
      ['4 daily commands', 'Run eslint -> --list -> --headed -> npm run report:custom before every commit.'],
      ['Listen on the go', 'Play step MP3 voice + ambient BG music directly above, or download revision-mix.mp3.'],
    ],
    S: [
      {
        t: '1. 12-Step Quick Revision Table',
        m: '१२ पायऱ्यांची झटपट उजळणी (English + Marathi)',
        d: 'Every step from Project Setup to Interview Q&A summarized in one clean revision reference.',
        L: [
          ['o', '1–4: Project -> .env/config -> utils -> baseFixture.js (Auto-Login)'],
          ['o', '5–7: POM Pages -> Loop Spec -> Reporters + globalTeardown'],
          ['o', '8–10: Department Scale -> Tags & Network -> Capstone Assertions'],
          ['g', '11–12: Codegen Refactoring -> Interview Q&A Mastery'],
        ],
        T: 1,
      },
      {
        t: '2. Short 5-File Framework Architecture',
        m: 'कोणत्याही नवीन प्रोजेक्टसाठी शॉर्ट साचा',
        d: 'Spin up a clean Playwright framework from scratch using just 5 essential files and one simple flow.',
        L: [
          ['o', 'ShortFramework/'],
          ['o', '  .env + playwright.config.js + fixtures/baseFixture.js'],
          ['o', '  pages/loginPage.js + tests/sample.spec.js'],
          ['g', '.env -> config -> baseFixture -> spec -> pages -> reports/'],
        ],
        T: 2,
      },
      {
        t: '3. 4 Essential Daily Commands',
        m: 'दररोज लागणाऱ्या ४ महत्त्वाच्या कमांड्स',
        d: 'Lint rules, verify discovery, watch headed execution, and open your custom HTML report.',
        L: [
          ['c', 'npx eslint <file.spec.js>'],
          ['c', 'npx playwright test --list'],
          ['c', 'npx playwright test <file.spec.js> --headed'],
          ['c', 'npm run report:custom'],
          ['g', 'Daily QA loop verified!'],
        ],
        T: 3,
      },
      {
        t: '4. MP3 Voice & Background Music Studio',
        m: 'MP3 व्हॉइस आणि पार्श्वसंगीत',
        d: 'Listen to synthesized MP3 voice narration mixed with ambient background music, or download MP3 files offline.',
        L: [
          ['o', '/assets/audio/step-1.mp3 .. step-13.mp3   (Per-step voice MP3s)'],
          ['o', '/assets/audio/bg-music.mp3               (Ambient looping synth pad)'],
          ['g', '/assets/audio/revision-mix.mp3           (Voice + BG music combined MP3)'],
        ],
        T: 4,
      },
    ],
    DX: [
      `<h3>1. 12-Step Framework Short Revision <span class="mr">(English + Marathi)</span></h3>
      <table>
        <tr><th>#</th><th>Step</th><th>Key File(s) in <code>Testsuite/</code></th><th>1-Line Summary (English &amp; Marathi)</th></tr>
        <tr><td>1</td><td><b>Project</b></td><td><code>package.json</code>, <code>playwright.config.js</code>, <code>.gitignore</code></td><td><code>npm init playwright@latest</code> creates the runner (<code>testDir: './tests'</code>, <code>workers: 1</code>, <code>timeout: 600_000</code>).<br><span class="mr">प्रोजेक्ट आणि Playwright सेटिंग तयार करणे.</span></td></tr>
        <tr><td>2</td><td><b>.env &amp; config</b></td><td><code>.env</code>, <code>env.js</code>, <code>config.js</code></td><td>Stores <code>DEV_URL</code>, credentials, <code>STATIC_OTP</code>, <code>DATE_BUTTON</code>, <code>LOOP_COUNT</code> in one place.<br><span class="mr">URL, पासवर्ड, OTP, तारीख व लूप काउंट एकाच ठिकाणी ठेवणे.</span></td></tr>
        <tr><td>3</td><td><b>Utils</b></td><td><code>WaitUtils.js</code>, <code>dataGenerator.js</code>, <code>dateSelect.js</code>, <code>Logger.js</code></td><td>Reusable helpers: smart clicks/waits, unique Faker data, calendar locators, console + file logs.<br><span class="mr">पुन्हा वापरता येणारे मदतनीस (वेट, युनिक डेटा, तारीख, लॉग्स).</span></td></tr>
        <tr><td>4</td><td><b>Fixtures</b></td><td><code>baseFixture.js</code></td><td>Auto-login via <code>loggedInPage</code> (reuses <code>.auth/session.json</code> &lt; 2h), auto-logs start/end via <code>await use(...)</code>.<br><span class="mr">प्रत्येक टेस्ट आधी आपोआप लॉगिन आणि सेशन सेव्ह करणे.</span></td></tr>
        <tr><td>5</td><td><b>Pages (POM)</b></td><td><code>BasePage.js</code>, <code>loginPage.js</code>, <code>admissionPage.js</code></td><td>Keeps locators and UI steps (<code>fillStep1..6</code>, <code>enterAndVerifyOtp</code>, <code>submitApplication</code>) out of tests.<br><span class="mr">वेबपेजचे लोकेटर्स आणि अॅक्शन्स वेगळ्या क्लासमध्ये ठेवणे.</span></td></tr>
        <tr><td>6</td><td><b>First Test</b></td><td><code>final_generalUG_loopadmission.spec.js</code>, <code>mechanicalData.js</code></td><td>Loops <code>LOOP_COUNT</code> times: generates data → fills Steps 1–10 → verifies → registers with <code>CleanupManager</code>.<br><span class="mr">पूर्ण अ‍ॅडमिशन फ्लो लूपमध्ये चालवणारी मुख्य टेस्ट फाइल.</span></td></tr>
        <tr><td>7</td><td><b>Reports &amp; Debug</b></td><td><code>CustomHTMLReporter.js</code>, <code>globalTeardown.js</code></td><td>Outputs <code>reports/custom/index.html</code>, <code>reports/results/</code>, <code>allure-results/</code>, <code>reports/logs/</code>, purges old files.<br><span class="mr">रिपोर्ट्स, स्क्रीनशॉट्स, व्हिडिओ, लॉग्स आणि जुन्या फाइल्स साफ करणे.</span></td></tr>
        <tr><td>8</td><td><b>Scale &amp; CI/CD</b></td><td><code>eslint.config.mjs</code>, <code>playwright.yml</code></td><td>Reuse same POM across departments, guard code with <code>eslint</code>, run CI on Git push/PR.<br><span class="mr">इतर विभागांसाठी पुन्हा वापर, ESLint तपासणी आणि GitHub Actions.</span></td></tr>
        <tr><td>9</td><td><b>Advanced</b></td><td><code>tagUtils.js</code>, <code>networkInterceptor.js</code></td><td>Tag tests (<code>--grep "@sanity"</code>), monitor live API calls, bulk Excel CAP upload, <code>--ui</code> mode.<br><span class="mr">टॅग्स, API मॉनिटरिंग, Excel बल्क अपलोड आणि UI मोड.</span></td></tr>
        <tr><td>10</td><td><b>Capstone</b></td><td><code>VerificationUtils.js</code></td><td>Add <code>expect(...)</code> / <code>expect.soft(...)</code> checks, validate with <code>eslint</code> &amp; <code>--list</code>, run <code>LOOP_COUNT=1 --headed</code>.<br><span class="mr">expect तपासणी जोडून १ लूपमध्ये टेस्ट पक्की करणे.</span></td></tr>
        <tr><td>11</td><td><b>Codegen</b></td><td><code>npx playwright codegen &lt;url&gt;</code></td><td>Record raw locators fast, then clean them into a POM class + spec.<br><span class="mr">रिकॉर्डरने लोकेटर्स काढून स्वच्छ POM मध्ये रूपांतर करणे.</span></td></tr>
        <tr><td>12</td><td><b>Interview Q&amp;A</b></td><td>Full <code>Testsuite/</code> architecture</td><td>Explain POM, <code>.auth/session.json</code>, <code>expect</code> vs <code>expect.soft</code>, <code>WaitUtils</code>, <code>pressSequentially</code>, &amp; <code>DATE_BUTTON</code>.<br><span class="mr">इंटरव्ह्यूमध्ये तुमचे पूर्ण फ्रेमवर्क आत्मविश्वासाने समजावून सांगणे.</span></td></tr>
      </table>`,

      `<h3>2. Short 5-File Framework Architecture &amp; Complete Code <span class="mr">(कोणत्याही नवीन प्रोजेक्टसाठी शॉर्ट साचा)</span></h3>
      <p>If you ever start a small, clean Playwright framework from zero, here is the complete working code for all <b>5 files</b>:</p>
      ${codeBlock(`ShortFramework/
├── fixtures/baseFixture.js # Auto-login fixture -> gives { loggedInPage }
├── pages/loginPage.js      # Locators + login() method (POM)
├── tests/sample.spec.js    # test('...', async ({ loggedInPage }) => { ... expect(...) })
├── .env                    # URL, EMAIL, PASSWORD, DATE_BUTTON
└── playwright.config.js    # testDir: './tests', screenshots/video on failure, HTML reporter`)}
      <h4>1. <code>.env</code></h4>
      ${codeBlock(`BASE_URL=https://demo-erp.example.com/login
EMAIL=demo.admin@example.com
PASSWORD="DemoAdmin@123"
DATE_BUTTON="Tuesday, December 1st,"`)}
      <h4>2. <code>playwright.config.js</code></h4>
      ${codeBlock(`const { defineConfig } = require('@playwright/test');
require('dotenv').config({ quiet: true });

module.exports = defineConfig({
  testDir: './tests',
  testMatch: ['**/*.spec.js'],
  timeout: 60_000,
  expect: { timeout: 6_000 },
  workers: 1,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'reports/results' }]],
  use: {
    baseURL: process.env.BASE_URL,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    launchOptions: { slowMo: 500 },
  },
});`)}
      <h4>3. <code>pages/loginPage.js</code></h4>
      ${codeBlock(`export class LoginPage {
  constructor(page) {
    this.page = page;
    this.emailInput = page.getByRole('textbox', { name: 'Email' });
    this.passwordInput = page.getByRole('textbox', { name: 'Password' });
    this.loginBtn = page.getByRole('button', { name: 'Login', exact: true });
  }
  async login(url, email, password) {
    await this.page.goto(url);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginBtn.click();
    await this.page.waitForLoadState('networkidle');
  }
}`)}
      <h4>4. <code>fixtures/baseFixture.js</code></h4>
      ${codeBlock(`import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage.js';

export const test = base.extend({
  loggedInPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.login(
      process.env.BASE_URL,
      process.env.EMAIL,
      process.env.PASSWORD
    );
    await use(page); // Test runs here already logged in!
  },
});
export { expect };`)}
      <h4>5. <code>tests/sample.spec.js</code></h4>
      ${codeBlock(`import { test, expect } from '../fixtures/baseFixture.js';

test('Verify user lands on dashboard after login', async ({ loggedInPage }) => {
  await expect(loggedInPage).not.toHaveURL(/\\/login/i);
  await expect(loggedInPage.locator('aside, header').first()).toBeVisible();
});`)}
      ${codeBlock('npx playwright test tests/sample.spec.js --headed')}
      <h4>Flow in 1 Glance <span class="mr">(एका नजरेत फ्लो)</span></h4>
      ${codeBlock(`.env ──▶ playwright.config.js ──▶ fixtures/baseFixture.js (Auto Login)
                                         │
                                         ▼
tests/*.spec.js ──calls──▶ pages/*.js (Locators & Actions) ──outputs──▶ reports/ (HTML + Screenshots + Logs)`)}`,

      `<h3>3. 4 Essential Commands <span class="mr">(दररोज लागणाऱ्या ४ कमांड्स)</span></h3>
      ${codeBlock(`npx eslint <file.spec.js>                        # 1. Syntax & rule check
npx playwright test --list                       # 2. Verify test discovery
npx playwright test <file.spec.js> --headed      # 3. Run with visible browser
npm run report:custom                            # 4. Open HTML report`)}
      ${tipBox('Quick Daily Routine', 'Always run <code>eslint</code> and <code>--list</code> first (takes 2 seconds), verify one loop with <code>--headed</code>, and review <code>reports/custom/index.html</code>.')}`,

      `<h3>4. MP3 Voice Narration &amp; Background Music <span class="mr">(MP3 व्हॉइस आणि पार्श्वसंगीत)</span></h3>
      <p>Use the audio bar right above the section pills to play any step's synthesized <b>MP3 voice narration</b> together with the looping <b>ambient background music</b> (with independent volume control), or download the pre-mixed MP3 tracks directly:</p>
      <ul>
        <li><b>Combined Revision Voice + Background Music Mix:</b> <a href="/assets/audio/revision-mix.mp3" download="qarp-12-step-revision-mix.mp3">Download revision-mix.mp3</a></li>
        <li><b>Step 13 Revision Voice Only:</b> <a href="/assets/audio/step-13.mp3" download="step-13-revision-voice.mp3">Download step-13.mp3</a></li>
        <li><b>Ambient Background Music Loop Only:</b> <a href="/assets/audio/bg-music.mp3" download="bg-music.mp3">Download bg-music.mp3</a></li>
      </ul>
      <div class="audio-inline">
        <audio controls preload="metadata" src="/assets/audio/revision-mix.mp3">Your browser does not support MP3 audio playback.</audio>
      </div>`,
    ],
    TR: [
      [4, 'frontend/assets/audio/', 0, ''],
      [4, 'bg-music.mp3', 1, '24s looping ambient pad'],
      [4, 'revision-mix.mp3', 1, 'voice + ambient music mix'],
      [4, 'step-1.mp3 .. step-13.mp3', 1, 'per-step MP3 voice tracks'],
      [2, 'ShortFramework/', 0, '5-file starter blueprint'],
      [1, '12-Step Summary Table', 0, 'all 12 steps at a glance'],
      [3, 'Daily Commands', 0, 'eslint, --list, --headed, report'],
    ],
  },
];
