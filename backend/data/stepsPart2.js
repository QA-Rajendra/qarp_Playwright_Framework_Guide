const { codeBlock, tipBox } = require('./stepHelpers');

module.exports = [
  {
    id: 'step-5',
    tab: '5 Pages (POM)',
    h: 'Step 5: Page Object Model (pages/)',
    sub: 'पेज ऑब्जेक्ट मॉडेल तयार करणे',
    notes: [
      ['Locator priority', 'Prefer getByRole("button", { name }) or getByRole("textbox", { name }) over brittle XPaths.'],
      ['No test() inside pages/', 'Page classes receive page in constructor(page); keep test() strictly inside tests/**/*.spec.js.'],
      ['Instantiate once before loop', 'Create new AdmissionPage(loggedInPage) once before the for loop, not inside each iteration.'],
    ],
    S: [
      {
        t: '1. Why POM & Folder Layout',
        m: 'POM ची गरज आणि फोल्डर्स',
        d: 'Keep business steps in .spec.js files and messy selectors/OTP/dropdown tricks inside pages/ classes.',
        L: [
          ['c', 'mkdir pages -Force'],
          ['c', 'New-Item -Path pages\\BasePage.js, pages\\loginPage.js, pages\\admissionPage.js -ItemType File -Force'],
          ['g', '3 Page Object classes created'],
        ],
        T: 1,
      },
      {
        t: '2. pages/BasePage.js',
        m: 'BasePage.js — मूळ पॅरेंट क्लास',
        d: 'Parent class providing shared waitForVisible, click, fill, waitForPageReady, and pause methods.',
        L: [
          ['c', 'code pages\\BasePage.js'],
          ['o', 'class BasePage { constructor(page) { ... } }'],
          ['o', 'click() -> WaitUtils.smartClick(), fill() -> WaitUtils.smartFill()'],
          ['g', 'BasePage parent class saved'],
        ],
        T: 2,
      },
      {
        t: '3. pages/loginPage.js',
        m: 'loginPage.js — लॉगिन आणि साइडबार नियंत्रण',
        d: 'Extends BasePage, handles email/password login, and automatically expands collapsed ERP sidebars.',
        L: [
          ['c', 'code pages\\loginPage.js'],
          ['o', 'export class LoginPage extends BasePage'],
          ['o', 'ensureSidebarExpanded() -> checks width < 100px & clicks trigger'],
          ['g', 'LoginPage POM saved'],
        ],
        T: 3,
      },
      {
        t: '4. pages/admissionPage.js',
        m: 'admissionPage.js — अ‍ॅडमिशन POM (Steps 1–10)',
        d: 'Defines lazy locators, shadcn/ui InputOTP pressSequentially typing, DOB date helper, and Back to Form loop reset.',
        L: [
          ['c', 'code pages\\admissionPage.js'],
          ['o', 'enterAndVerifyOtp() -> otpInput.pressSequentially(otp, { delay: 100 })'],
          ['o', 'submitApplication() -> submitAndContinueBtn -> backToFormBtn'],
          ['g', 'AdmissionPage POM ready'],
        ],
        T: 4,
      },
      {
        t: '5. Connections, Example & POM Rules',
        m: 'जोडणी, उदाहरण आणि नियम',
        d: 'Two clean spec calls trigger ~40 underlying UI interactions cleanly across every department.',
        L: [
          ['o', 'await admissionPage.fillStep1BasicDetails(data, program);'],
          ['o', 'await admissionPage.submitApplication();'],
          ['g', 'Step 5 complete! Ready for Step 6 (final_generalUG_loopadmission.spec.js)'],
        ],
        T: 4,
      },
    ],
    DX: [
      `<h3>1. What to Do &amp; Why It Is Required <span class="mr">(काय करायचे आणि का गरजेचे?)</span></h3>
      <p>Create one JavaScript <b>class</b> per screen/module inside <code>Testsuite/pages/</code>:</p>
      <ul>
        <li><code>BasePage.js</code> — parent class holding common actions (<code>click</code>, <code>fill</code>, <code>waitForVisible</code>).</li>
        <li><code>loginPage.js</code> — handles Login screen, error messages, and expanding the sidebar (<code>extends BasePage</code>).</li>
        <li><code>admissionPage.js</code> — holds all locators and methods for Steps 1–10 of Admission (<code>fillStep1BasicDetails</code>, <code>enterAndVerifyOtp</code>, <code>uploadAllDocuments</code>, <code>submitApplication</code>).</li>
      </ul>
      <table>
        <tr><th>Without POM (Fragile)</th><th>With POM (Maintainable)</th></tr>
        <tr><td>Raw CSS/XPath duplicated across 10 department test files</td><td>Selector defined <b>once</b> inside <code>AdmissionPage</code> constructor</td></tr>
        <tr><td>Hard to understand what a test does</td><td>Spec reads like English: <code>fillStep1BasicDetails()</code> → <code>submitApplication()</code></td></tr>
      </table>
      <p class="mr">टेस्ट फाइलमध्ये फक्त काम काय करायचे ते लिहिले जाते, आणि कोणते बटण/टेक्स्टबॉक्स कुठे आहे हे <code>pages/</code> मध्ये असते. उद्या वेबसाइटवर एखाद्या बटणाचे नाव बदलले, तर फक्त <code>admissionPage.js</code> मधील १ ओळ बदलली की सर्व विभागांच्या टेस्ट चालतात!</p>
      ${codeBlock(`Testsuite/
└── pages/
    ├── BasePage.js        ← Parent class (reusable click/fill/wait methods)
    ├── loginPage.js       ← Login page POM (extends BasePage)
    └── admissionPage.js   ← Master Admission POM (Steps 1–10 + Uploads + Submit)`)}`,

      `<h3>2. <code>pages/BasePage.js</code> <span class="mr">(मूळ पॅरेंट क्लास)</span></h3>
      ${codeBlock(`import { expect } from '@playwright/test';
import { WaitUtils } from '../utils/WaitUtils.js';

export class BasePage {
  constructor(page) {
    if (!page) throw new Error('A Playwright page instance is required.');
    this.page = page;
  }

  async waitForVisible(locator, timeout = 10_000) {
    await expect(locator).toBeVisible({ timeout });
  }

  async click(locator, options = {}) {
    await WaitUtils.smartClick(locator, options);
  }

  async fill(locator, value, options = {}) {
    await WaitUtils.smartFill(locator, value, options);
  }

  async waitForPageReady() {
    await this.page.waitForLoadState('domcontentloaded');
  }

  async pause(milliseconds = 300) {
    await WaitUtils.pause(this.page, milliseconds);
  }
}`)}
      <ul>
        <li><b>Defensive guard:</b> <code>if (!page) throw ...</code> catches mistakes early if someone forgets to pass <code>loggedInPage</code> into <code>new LoginPage()</code>.</li>
        <li><b>Inheritance:</b> Subclasses write <code>extends BasePage</code> and call <code>super(page)</code> so they automatically get <code>this.click()</code>, <code>this.fill()</code>, and <code>this.waitForVisible()</code> backed by <code>WaitUtils</code>.</li>
      </ul>`,

      `<h3>3. <code>pages/loginPage.js</code> <span class="mr">(लॉगिन आणि साइडबार)</span></h3>
      ${codeBlock(`import { WaitUtils } from '../utils/WaitUtils.js';
import { BasePage } from './BasePage.js';

export class LoginPage extends BasePage {
  constructor(page) {
    super(page); // Calls BasePage constructor and sets this.page

    this.emailInput = page.locator(
      'input[type="email"], input[name*="email" i], input[placeholder*="email" i]'
    ).first();
    this.passwordInput = page.locator(
      'input[type="password"], input[name*="password" i], input[placeholder*="password" i]'
    ).first();
    this.loginButton = page.locator(
      'button[type="submit"], button:has-text("Login"), button:has-text("Log In")'
    ).first();

    this.sidebarToggleBtn = page
      .locator('[data-sidebar="trigger"]')
      .or(page.locator('button:has(svg.lucide-panel-left)'));
  }

  async login(email, password) {
    if (!this.page.url().includes('/login')) {
      const emailVisible = await this.emailInput.isVisible({ timeout: 2000 }).catch(() => false);
      if (!emailVisible) {
        await this.ensureSidebarExpanded();
        return;
      }
    }

    await this.fill(this.emailInput, email || '', { timeout: 15_000 });
    await this.fill(this.passwordInput, password || '', { timeout: 15_000 });
    await this.click(this.loginButton, { timeout: 15_000 });
    await WaitUtils.waitForPageLoad(this.page, 15000);
    await this.ensureSidebarExpanded();
  }

  async ensureSidebarExpanded() {
    const sidebar = this.page.locator('[data-sidebar="sidebar"], aside').first();
    const box = await sidebar.boundingBox().catch(() => null);
    const isCollapsed = (box && box.width < 100);
    const toggle = this.sidebarToggleBtn.first();
    if (isCollapsed && (await toggle.isVisible({ timeout: 2500 }).catch(() => false))) {
      await toggle.click().catch(() => {});
    }
  }
}`)}
      ${tipBox('Resilient Multi-Selector & BoundingBox Check', 'Comma-separated CSS selectors (<code>input[type="email"], input[name*="email" i]</code>) act as a fallback chain if markup changes slightly, and <code>sidebar.boundingBox()</code> detects narrow icon-only sidebars (<code>width &lt; 100px</code>) so navigation links are always expanded before clicking.')}`,

      `<h3>4. <code>pages/admissionPage.js</code> &amp; Playwright Locator Strategy</h3>
      ${codeBlock(`import { expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';
import { WaitUtils } from '../utils/WaitUtils.js';
import { VerificationUtils } from '../utils/VerificationUtils.js';
import config from '../config/env.js';
import { getDateButtonLocator } from '../utils/dateSelect.js';

export class AdmissionPage {
  constructor(page) {
    this.page = page;
    this.isLateralAdmission = false;

    this.studentsAdmissionMenuBtn = page.getByRole('button', { name: 'Students & Admission' });
    this.admissionManagementLink = page.getByRole('link', { name: 'Management', exact: true });
    this.addNewApplicationBtn = page.getByRole('button', { name: 'Add New Application' });
    this.closeInstructionsBtn = page.getByRole('button', { name: 'Close instructions' });

    // Step 1 Locators
    this.dteAppNumberInput = page.getByRole('textbox', { name: 'DTE Application Number *' });
    this.dobDropdown = page.getByRole('combobox', { name: 'Date of Birth' });
    this.dobSelectBtn = getDateButtonLocator(page, config.dobDateButton, {
      allowAnyWeekday: !process.env.DOB_DATE_BUTTON,
    });
    this.step2Btn = page.getByRole('button', { name: 'Step 2' });
    this.submitAndContinueBtn = page.getByRole('button', { name: 'Submit form and continue' });
    this.backToFormBtn = page.getByRole('button', { name: 'Back to Form' });
  }

  async navigateToAdmissionForm() {
    await this.navigateToAdmissionManagement();
    await this.addNewApplicationBtn.click();
    await this.wait(2000);
    await this.closeInstructionsBtn.click();
    await this.zoomOutBrowser();
  }

  async enterAndVerifyOtp(otpValue = config.staticOtp || '123456') {
    const otpInput = this.page.locator('#otp, input[data-input-otp="true"]').first();
    await otpInput.waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
    if (!(await otpInput.isVisible().catch(() => false))) return;

    await otpInput.click({ force: true }).catch(() => {});
    await otpInput.pressSequentially(String(otpValue), { delay: 100 }).catch(() => {});
    const verifyBtn = this.page.getByRole('button', { name: 'Verify OTP' }).first();
    if (await verifyBtn.isVisible().catch(() => false)) await verifyBtn.click();
  }

  async submitApplication() {
    if (await this.submitAndContinueBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
      await this.submitAndContinueBtn.scrollIntoViewIfNeeded();
      await this.submitAndContinueBtn.click();
      await this.wait(2000);
    }
    if (await this.backToFormBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
      await this.backToFormBtn.click();
      await this.wait(1000);
    }
  }
}`)}
      <h4>Under the Hood</h4>
      <ul>
        <li><b>Lazy locators:</b> Creating <code>this.dteAppNumberInput = page.getByRole(...)</code> inside <code>constructor(page)</code> does not query the screen yet — Playwright evaluates the locator fresh each time <code>.fill()</code> or <code>.click()</code> executes, eliminating stale element errors!</li>
        <li><b>Why <code>pressSequentially()</code> for OTP?</b> React <code>shadcn/ui InputOTP</code> manages 6 slot boxes by listening to individual <code>keydown</code>/<code>input</code> keystrokes. <code>.fill('123456')</code> injects text instantaneously and often leaves <b>Verify OTP</b> disabled; <code>pressSequentially(otp, { delay: 100 })</code> simulates human typing digit by digit.</li>
        <li><b>Why <code>backToFormBtn.click()</code>?</b> In a 40-student loop, clicking <b>Back to Form</b> resets Step 1 cleanly so iteration <code>i + 1</code> begins immediately without reloading the sidebar.</li>
      </ul>`,

      `<h3>5. Connections, Locator Priority &amp; POM Rules</h3>
      ${codeBlock(`[fixtures/baseFixture.js] ──uses──▶ [pages/loginPage.js] ──extends──▶ [pages/BasePage.js]
                                                                               │
                                                                               ▼
[final_generalUG_loopadmission.spec.js] ──uses──▶ [pages/admissionPage.js] ──▶ [utils/WaitUtils.js]
                                                        │
                                                        ├──▶ [config/env.js] (staticOtp, dateButton)
                                                        └──▶ [utils/dateSelect.js] (getDateButtonLocator)`)}
      <h4>Playwright Locator Priority (Best → Last Resort)</h4>
      <table>
        <tr><th>Priority</th><th>Method</th><th>Example</th></tr>
        <tr><td>1 (Best)</td><td><code>getByRole()</code></td><td><code>page.getByRole('button', { name: 'Step 2' })</code></td></tr>
        <tr><td>2</td><td><code>getByLabel()</code> / <code>getByPlaceholder()</code></td><td><code>page.getByPlaceholder('Enter OTP')</code></td></tr>
        <tr><td>3</td><td><code>getByTestId()</code> / Stable attributes</td><td><code>page.locator('[data-sidebar="trigger"]')</code></td></tr>
        <tr><td>4 (Last)</td><td>Complex XPath</td><td>Avoid brittle paths like <code>//div[3]/div[2]/button</code></td></tr>
      </table>
      <h4>Practical Example</h4>
      ${codeBlock('await admissionPage.fillStep1BasicDetails(data, program);\nawait admissionPage.submitApplication();')}
      <p>Behind those 2 lines, Playwright fills DTE number, selects UG/General/CAP/B.Tech, picks <code>UG-Mechanical Engineering</code>, selects a paying category, verifies student mobile + email OTPs, picks DOB, submits, and resets to Step 1.</p>`,
    ],
    TR: [
      [1, 'pages/', 0, 'Page Object Model (A–Z)'],
      [4, 'admissionPage.js', 1, 'Steps 1–10 + InputOTP + submit'],
      [2, 'BasePage.js', 1, 'parent click/fill/wait'],
      [3, 'loginPage.js', 1, 'extends BasePage + sidebar'],
    ],
  },
  {
    id: 'step-6',
    tab: '6 First Test',
    h: 'Step 6: Write final_generalUG_loopadmission.spec.js & Run',
    sub: 'टेस्ट लिहिणे, तपासणी जोडणे आणि रन करणे',
    notes: [
      ['Test LOOP_COUNT=1 first', 'Validate in 45 seconds before launching a 40-student batch.'],
      ['Clear PowerShell Env vars', 'Run Remove-Item Env:LOOP_COUNT after temporary overrides so .env LOOP_COUNT=40 takes effect again.'],
      ['Use web-first assertions', 'Prefer await expect(locator).toBeVisible() (auto-retries) over expect(await locator.isVisible()).toBe(true).'],
    ],
    S: [
      {
        t: '1. Spec Overview & Required Files',
        m: 'टेस्टची रचना आणि फाईल लोकेशन',
        d: 'Prepare upload assets in data/, department metadata in mechanicalData.js, and the spec inside tests/StartToEnd/.',
        L: [
          ['o', 'data/file-sample_150kB.pdf, photo.png, download.png'],
          ['o', 'tests/StartToEnd/demo_mechanical_department/mechanicalData.js'],
          ['o', 'tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js'],
          ['g', 'Test inputs & spec path verified'],
        ],
        T: 1,
      },
      {
        t: '2. mechanicalData.js & Full Admission Spec',
        m: 'mechanicalData.js आणि संपूर्ण .spec.js कोड',
        d: 'Connect baseFixture, config.loopCount, AdmissionPage (Steps 1–10), Faker data, and CleanupManager.',
        L: [
          ['c', 'code tests\\StartToEnd\\demo_mechanical_department\\admission\\final_generalUG_loopadmission.spec.js'],
          ['o', 'for (let i = 0; i < config.loopCount; i++) {'],
          ['o', '  const data = generateAdmissionData();'],
          ['o', '  await admissionPage.fillStep1BasicDetails(data, program); ... submitApplication();'],
          ['g', '  cleanupManager.register("admissions", ...); }'],
        ],
        T: 2,
      },
      {
        t: '3. Assertions, Cleanup & Full Wiring',
        m: 'तपासणी, क्लीनअप आणि संपूर्ण जोडणी',
        d: 'Use auto-retrying expect() assertions or VerificationUtils and record IDs in .cleanup-manifest.json.',
        L: [
          ['o', 'await expect(admissionPage.dteAppNumberInput).toBeVisible({ timeout: 10_000 });'],
          ['o', 'cleanupManager.register("admissions", { email, dteNumber, mobile, program });'],
          ['g', 'Saved to test-results/.cleanup-manifest.json'],
        ],
        T: 3,
      },
      {
        t: '4. 3-Step Validation & Execution',
        m: 'टेस्ट तपासून रन कशी करायची',
        d: 'Run ESLint check, list tests, run 1 loop --headed, then clear the env override for the full 40-loop batch.',
        L: [
          ['c', 'npx eslint tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js'],
          ['c', 'npx playwright test --list tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js'],
          ['c', '$env:LOOP_COUNT="1"; npx playwright test tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js --headed'],
          ['g', '  1 passed (48s) -> Ready for Step 7 (Reports & Debugging)'],
        ],
        T: 3,
      },
    ],
    DX: [
      `<h3>1. What to Do &amp; Where Files Live <span class="mr">(काय करायचे आणि कुठे ठेवायचे?)</span></h3>
      <ol>
        <li>Ensure department data exists in <code>mechanicalData.js</code> and upload files exist in <code>data/</code>.</li>
        <li>Write <code>final_generalUG_loopadmission.spec.js</code> inside <code>tests/StartToEnd/demo_mechanical_department/admission/</code>.</li>
        <li>Add assertion checks (<code>expect</code> / <code>VerificationUtils</code>) to verify each submission succeeded.</li>
        <li>Register created records with <code>cleanupManager.register(...)</code>.</li>
      </ol>
      ${codeBlock(`Testsuite/
├── data/
│   ├── file-sample_150kB.pdf    ← Uploaded in Step 6 & Step 8
│   ├── photo.png                ← Uploaded in Step 8 (Student photo)
│   └── download.png             ← Uploaded in Step 8 (Signature)
└── tests/
    └── StartToEnd/
        └── demo_mechanical_department/
            ├── mechanicalData.js                         ← Department program metadata
            └── admission/
                └── final_generalUG_loopadmission.spec.js ← Your executable test spec`)}
      ${tipBox('Why instantiate new AdmissionPage() BEFORE the for loop', 'Creating <code>const admissionPage = new AdmissionPage(loggedInPage)</code> once before the loop avoids re-allocating 50+ locators 40 times and keeps iteration transitions fast and clean.')}`,

      `<h3>2. Complete <code>mechanicalData.js</code> &amp; <code>final_generalUG_loopadmission.spec.js</code></h3>
      ${codeBlock(`// mechanicalData.js
export const departmentMeta = {
  departmentName: 'Department of Mechanical Engineering',
  programName: 'UG-Mechanical Engineering',
  programCode: 'UG-Mech',
  examProgram: 'BTechMechanical',
  abbreviation: 'B.Tech',
};`)}
      ${codeBlock(`// final_generalUG_loopadmission.spec.js
import { test, expect } from '../../../../fixtures/baseFixture.js';
import path from 'path';
import config from '../../../../config/env.js';
import { AdmissionPage } from '../../../../pages/admissionPage.js';
import { generateAdmissionData } from '../../../../utils/dataGenerator.js';
import { departmentMeta } from '../mechanicalData.js';
import { cleanupManager } from '../../../../utils/CleanupManager.js';

const program = departmentMeta.programName;

test('Run Admission Application creation loop with Page Objects and Dynamic Data', async ({ loggedInPage }) => {
  const admissionPage = new AdmissionPage(loggedInPage);

  const pdfPath = path.resolve('data/file-sample_150kB.pdf');
  const imagePath = path.resolve('data/photo.png');
  const signPath = path.resolve('data/download.png');

  await admissionPage.navigateToAdmissionForm();

  const loopCount = config.loopCount;
  for (let i = 0; i < loopCount; i++) {
    console.log(\`\\n🚀 Starting Application Iteration \${i + 1} of \${loopCount}\`);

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

    cleanupManager.register('admissions', {
      email: data.email,
      dteNumber: data.dteNumber,
      mobile: data.mobile,
      program,
    });
  }
});`)}`,

      `<h3>3. Web-First Assertions, Cleanup &amp; Complete Framework Connections</h3>
      <ul>
        <li><code>path.resolve('data/...')</code> works on any drive/user as long as Playwright runs from <code>Testsuite/</code>.</li>
        <li><code>navigateToAdmissionForm()</code> runs once before the loop; <code>submitApplication()</code> clicks <b>Back to Form</b> to reset for iterations <code>2..40</code>.</li>
        <li><code>cleanupManager.register('admissions', ...)</code> logs created student metadata (<code>{ item, runId, timestamp }</code>) into <code>test-results/.cleanup-manifest.json</code> for traceability or optional teardown.</li>
      </ul>
      ${tipBox('Web-First Auto-Retrying Assertions vs Flaky Boolean Checks', 'Always write <code>await expect(admissionPage.dteAppNumberInput).toBeVisible({ timeout: 10_000 })</code> (Playwright keeps polling until visible or 10s expires), NEVER <code>expect(await locator.isVisible()).toBe(true)</code> (checks only once at that exact millisecond and fails if the screen takes 200ms to render!).')}
      ${codeBlock(`1. .env / config/env.js      ──▶ loopCount (40), staticOtp (123456), dateButton
2. fixtures/baseFixture.js   ──▶ logs TEST START, auto-logs in -> gives loggedInPage
3. mechanicalData.js         ──▶ gives program = 'UG-Mechanical Engineering'
4. utils/dataGenerator.js    ──▶ generates fresh data per student
5. pages/admissionPage.js    ──▶ runs Steps 1–10 UI clicks & uploads from data/
6. utils/VerificationUtils   ──▶ verifies toast / student row in table
7. utils/CleanupManager.js   ──▶ writes test-results/.cleanup-manifest.json`)}`,

      `<h3>4. Validate &amp; Run in 3 Steps <span class="mr">(टेस्ट तपासून रन कशी करायची)</span></h3>
      <table>
        <tr><th>Stage</th><th>Command</th><th>What It Catches in Seconds</th></tr>
        <tr><td>Step A: Lint</td><td><code>npx eslint &lt;spec&gt;</code></td><td>Syntax typos, undefined vars, accidental <code>test.only</code> (takes ~2s, no browser).</td></tr>
        <tr><td>Step B: List</td><td><code>npx playwright test --list &lt;spec&gt;</code></td><td>Broken relative <code>import</code> paths or malformed <code>.env</code> config before launching Chromium.</td></tr>
        <tr><td>Step C: Smoke 1x</td><td><code>$env:LOOP_COUNT="1"; npx playwright test &lt;spec&gt; --headed</code></td><td>Live UI changes (like expired <code>DATE_BUTTON</code>) in ~45s instead of waiting 15 minutes!</td></tr>
      </table>
      ${codeBlock(`cd Testsuite
npx eslint tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js
npx playwright test --list tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js
$env:LOOP_COUNT="1"; npx playwright test tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js --headed`)}
      <h4>Then run the full batch (<code>LOOP_COUNT=40</code> from <code>.env</code>):</h4>
      ${codeBlock(`Remove-Item Env:LOOP_COUNT -ErrorAction SilentlyContinue
npx playwright test tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js`)}`,
    ],
    TR: [
      [1, 'data/', 0, 'download.png, file-sample_150kB.pdf, photo.png'],
      [3, 'test-results/', 0, ''],
      [3, '.cleanup-manifest.json', 1, 'registered student IDs'],
      [1, 'tests/StartToEnd/demo_mechanical_department/', 0, ''],
      [2, 'admission/', 1, ''],
      [2, 'final_generalUG_loopadmission.spec.js', 2, 'Steps 1–10 loop test'],
      [2, 'mechanicalData.js', 1, 'UG-Mechanical Engineering'],
    ],
  },
  {
    id: 'step-7',
    tab: '7 Reports & Debug',
    h: 'Step 7 (Final Step): Reports, Logs, Global Teardown & Debugging',
    sub: 'रिपोर्ट्स, लॉग्स, क्लीनअप आणि एरर शोधणे',
    notes: [
      ['Read error.log first', 'Check the first Error: line — it shows the exact locator and line number in pages/.'],
      ['Keep newest 5 reports', 'globalTeardown calls purgeStaleReports(5) automatically so reports/ never fills disk.'],
      ['Use WAIT_ON_FAILURE=true', 'Keeps the browser open 15s when a headed debug run fails so you can inspect the DOM.'],
    ],
    S: [
      {
        t: '1. Where Reports, Logs & Artifacts Live',
        m: 'सर्व फाइल्स कुठे सेव्ह होतात?',
        d: 'Playwright writes Custom HTML, standard Playwright HTML, Allure data, screenshots, videos, traces, and logs.',
        L: [
          ['o', 'reports/custom/index.html        <- Custom HTML Dashboard'],
          ['o', 'reports/results/index.html    <- Playwright HTML Report'],
          ['o', 'reports/allure-results/       <- Raw Allure JSON + attachments'],
          ['o', 'reports/logs/execution.log & error.log'],
          ['g', 'All post-run artifacts organized cleanly'],
        ],
        T: 1,
      },
      {
        t: '2. Reporters & Global Teardown',
        m: '4 रिपोर्टर्स आणि globalTeardown क्लीनअप',
        d: 'Configured 4 reporters in playwright.config.js plus CleanupManager.performGlobalTeardown() keeping the newest 5 runs.',
        L: [
          ['o', "reporter: [['./utils/CustomHTMLReporter.js'], ['html'], ['list'], ['allure-playwright']]"],
          ['o', 'globalTeardown -> purgeStaleReports(5) + cleanTempFiles()'],
          ['o', 'executeDBCleanup() skipped when ENABLE_DB_CLEANUP=false'],
          ['g', 'Automatic teardown & retention complete'],
        ],
        T: 2,
      },
      {
        t: '3. Commands to View Reports',
        m: 'रिपोर्ट पाहण्याच्या कमांड्स',
        d: 'Open the Custom HTML dashboard, Playwright HTML report, Allure report, or replay a failure trace ZIP.',
        L: [
          ['c', 'npm run report:custom'],
          ['c', 'npx playwright show-report reports/results'],
          ['c', 'npm run allure:serve'],
          ['c', 'npx playwright show-trace reports/custom/traces/trace_1.zip'],
          ['g', 'Reports served locally'],
        ],
        T: 2,
      },
      {
        t: '4. Debugging Method & Common Error Fixes',
        m: 'एरर कसे ओळखायचे आणि सोडवायचे',
        d: 'Read error.log, inspect screenshot/video in Custom HTML report, and reproduce with --headed, --debug, or WAIT_ON_FAILURE=true.',
        L: [
          ['c', '$env:LOOP_COUNT="1"; npx playwright test ... --debug'],
          ['c', '$env:LOOP_COUNT="1"; $env:WAIT_ON_FAILURE="true"; npx playwright test ... --headed'],
          ['g', 'Congratulations! All 7 core steps of the Playwright Framework are complete!'],
        ],
        T: 3,
      },
    ],
    DX: [
      `<h3>1. Where Reports, Logs &amp; Artifacts Are Stored <span class="mr">(सर्व फाइल्स कुठे सेव्ह होतात?)</span></h3>
      <p>Configured in <code>playwright.config.js</code> and <code>Logger.js</code>:</p>
      ${codeBlock(`Testsuite/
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
    └── .cleanup-manifest.json          ← List of created admissions/records by runId`)}
      <table>
        <tr><th>Artifact</th><th>Best For Answering...</th></tr>
        <tr><td><code>reports/logs/error.log</code></td><td><i>"Which exact locator and line number threw an exception?"</i></td></tr>
        <tr><td><code>screenshots/</code></td><td><i>"Was a validation modal, toast, or blank screen visible at failure time?"</i></td></tr>
        <tr><td><code>videos/</code> (<code>.webm</code>)</td><td><i>"What happened in the 5 seconds leading up to the failure?"</i></td></tr>
        <tr><td><code>traces/</code> (<code>.zip</code>)</td><td><i>"What were the exact DOM snapshots, console logs, and network API responses?"</i></td></tr>
      </table>`,

      `<h3>2. Reporters &amp; Global Teardown <span class="mr">(रिपोर्टर्स आणि क्लीनअप)</span></h3>
      ${codeBlock(`// playwright.config.js
const reportDir = path.resolve(__dirname, 'reports');
module.exports = defineConfig({
  globalTeardown: './utils/globalTeardown.js',
  outputDir: path.join(reportDir, 'failure'),
  reporter: [
    ['./utils/CustomHTMLReporter.js'],
    ['html', { open: 'never', outputFolder: path.join(reportDir, 'results') }],
    ['list'],
    ['allure-playwright', { resultsDir: path.join(reportDir, 'allure-results') }],
  ],
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: process.env.VIDEO_MODE || envConfig.videoMode || 'retain-on-failure',
  },
});`)}
      ${codeBlock(`// utils/globalTeardown.js & CleanupManager.js
async function globalTeardown(config) {
  const cleanupManager = new CleanupManager({ reuseActiveRun: true });
  await cleanupManager.performGlobalTeardown();
  // purgeStaleReports(5) keeps newest 5 items per folder
  // executeDBCleanup() runs ONLY if ENABLE_DB_CLEANUP === 'true'
}`)}
      ${codeBlock(`Test finishes (Pass or Fail)
   ├──▶ baseFixture.js (logger) ──▶ writes Pass/Fail + attaches reports/logs/execution.log
   ├──▶ CustomHTMLReporter.onEnd() ──▶ writes reports/custom/index.html + copies screenshots/videos
   ├──▶ Playwright HTML + Allure  ──▶ writes reports/results/ & reports/allure-results/
   └──▶ globalTeardown.js         ──▶ purgeStaleReports(5) + cleanTempFiles() + optional DB cleanup`)}
      ${tipBox('globalTeardown vs afterAll', '<code>test.afterAll</code> runs per test file/worker, whereas <code>globalTeardown</code> runs <b>once after every worker across the entire test suite finishes</b> — ideal for pruning old reports and summarizing cleanup.')}`,

      `<h3>3. Commands to View Reports &amp; Trace Viewer Deep Dive <span class="mr">(रिपोर्ट पाहण्याच्या कमांड्स)</span></h3>
      ${codeBlock(`cd Testsuite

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
npx playwright show-trace reports/custom/traces/trace_1.zip`)}
      <ul>
        <li><b>What Trace Viewer shows you:</b> Hover over any action in the timeline to inspect <b>Before / Action / After</b> DOM snapshots (interactive, not flat images!), console errors, and the full HTTP network waterfall.</li>
        <li><b>Note on <code>trace: 'on-first-retry'</code>:</b> Traces record only when <code>retries &gt;= 1</code> and a test fails once then retries, keeping first-pass runs fast.</li>
      </ul>`,

      `<h3>4. 4-Layer Debugging Method &amp; Top 6 Common Errors <span class="mr">(एरर कसे ओळखायचे आणि सोडवायचे)</span></h3>
      <ol>
        <li><b>Layer 1 — Error Log:</b> Read the first <code>Error:</code> line in <code>reports/logs/error.log</code> for exact locator &amp; file line (e.g., <code>pages/admissionPage.js:494</code>).</li>
        <li><b>Layer 2 — Visual Evidence:</b> Open <code>reports/custom/index.html</code> (<code>npm run report:custom</code>), filter by Failed, and inspect Screenshot &amp; Video.</li>
        <li><b>Layer 3 — Single-Loop Reproduction:</b> Run <code>LOOP_COUNT=1</code> with <code>--headed</code> and <code>WAIT_ON_FAILURE=true</code> so the browser stays open 15s on failure.</li>
        <li><b>Layer 4 — Step-by-Step Inspector:</b> Run with <code>--debug</code> to pause line-by-line and test locators directly inside the live browser.</li>
      </ol>
      ${codeBlock(`cd Testsuite
$env:LOOP_COUNT="1"; npx playwright test tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js --headed
$env:LOOP_COUNT="1"; npx playwright test tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js --debug
$env:LOOP_COUNT="1"; $env:WAIT_ON_FAILURE="true"; npx playwright test tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js --headed`)}
      <table>
        <tr><th>Error You See</th><th>Why It Happened (मराठी + English)</th><th>Exact Fix</th></tr>
        <tr><td><code>Timeout ... waiting for getByRole('button', { name: '... 1st,' })</code></td><td>Month changed, so calendar weekday/month changed.<br><span class="mr">महिना बदलल्याने कॅलेंडर बटणाचे नाव बदलले.</span></td><td>Update <code>DATE_BUTTON</code> in <code>Testsuite/.env</code> (e.g. <code>"Tuesday, December 1st,"</code>).</td></tr>
        <tr><td><code>ENOENT: no such file or directory ... data/photo.png</code></td><td>Command ran from parent folder instead of <code>Testsuite/</code>.<br><span class="mr">चुकीच्या फोल्डरमधून कमांड चालवली.</span></td><td>Always run <code>cd Testsuite</code> first.</td></tr>
        <tr><td>Test lands on <code>/login</code> &amp; fails on <code>navigateToAdmissionForm</code></td><td>Cached <code>.auth/session.json</code> expired or wrong credentials.<br><span class="mr">लॉगिन सेशन एक्सपायर झाले.</span></td><td>Delete <code>Testsuite/.auth/session.json</code> and check <code>.env</code> credentials.</td></tr>
        <tr><td>Loop #1 passes, Loop #2 fails on Step 1</td><td><b>Back to Form</b> button wasn't clicked or modal blocked it.<br><span class="mr">दुसऱ्या लूपसाठी रिकामा फॉर्म उघडला नाही.</span></td><td>Watch Loop #1 → #2 transition with <code>--headed</code> in <code>admissionPage.js</code>.</td></tr>
        <tr><td>Stuck on <code>Verify OTP</code> button (disabled)</td><td><code>STATIC_OTP</code> changed or OTP missed keystrokes.<br><span class="mr">OTP चुकीचा किंवा टाइप व्यवस्थित झाले नाही.</span></td><td>Verify <code>STATIC_OTP=123456</code> in <code>.env</code> and keep <code>SLOWMO=500</code> or <code>1000</code>.</td></tr>
        <tr><td><code>Test timeout of 600000ms exceeded</code></td><td>40 full loops with <code>SLOWMO=1000</code> took &gt; 10 min.<br><span class="mr">४० लूप चालवायला १० मिनिटांपेक्षा जास्त वेळ लागला.</span></td><td>Test with <code>LOOP_COUNT=2</code> locally, or set <code>$env:TEST_TIMEOUT="1800000"; $env:SLOWMO="0"</code>.</td></tr>
      </table>`,
    ],
    TR: [
      [1, 'reports/', 0, ''],
      [1, 'allure-results/', 1, 'Allure raw JSON'],
      [1, 'custom/', 1, 'index.html, screenshots, videos, traces'],
      [1, 'logs/', 1, 'execution.log + error.log'],
      [1, 'results/', 1, 'Playwright HTML report'],
      [3, 'test-results/.cleanup-manifest.json', 0, 'created IDs by runId'],
      [2, 'utils/globalTeardown.js', 0, 'purgeStaleReports(5) + CleanupManager'],
    ],
  },
  {
    id: 'step-8',
    tab: '8 Scale & CI/CD',
    h: 'Step 8: Scaling to New Departments, Pre/Post Hooks, ESLint & CI/CD',
    sub: 'नवीन विभाग, कोड तपासणी आणि GitHub Actions',
    notes: [
      ['Scale in 2 minutes', 'Reuse AdmissionPage + baseFixture; change only ../mechanicalData.js to ../environmentalData.js.'],
      ['Per-test hooks', 'Use test.beforeEach and test.afterEach + captureScreenshot() for multi-case suites like login.spec.js.'],
      ['ESLint + GitHub CI', 'Run npm run lint:framework before pushing; use if: always() in CI so failure reports still upload.'],
    ],
    S: [
      {
        t: '1. Why Scaling & Where Files Live',
        m: 'नवीन विभागासाठी त्याच कोडचा वापर आणि लोकेशन',
        d: 'Avoid rewriting AdmissionPage for 10 departments; keep CI, ESLint, and multi-department specs organized.',
        L: [
          ['o', '.github/workflows/playwright.yml'],
          ['o', 'eslint.config.mjs'],
          ['o', 'tests/1_loginPage/login.spec.js'],
          ['o', 'tests/StartToEnd/demo_environmental_department/admission/generalUG_loopadmission.spec.js'],
          ['g', 'Same POM scales across every department'],
        ],
        T: 1,
      },
      {
        t: '2. Scaling to Environmental Engineering',
        m: 'Environmental विभागासाठी generalUG_loopadmission.spec.js',
        d: 'Swap only the department data import and pick a random Photo1..Photo5 asset.',
        L: [
          ['o', "import { departmentMeta } from '../environmentalData.js';"],
          ['o', "const program = departmentMeta.programName; // 'UG-Environmental Engineering'"],
          ['o', 'const randomPhotoNum = Math.floor(Math.random() * 5) + 1;'],
          ['g', 'Full Environmental admission spec ready in 2 minutes'],
        ],
        T: 2,
      },
      {
        t: '3. beforeEach, afterEach & expect',
        m: 'login.spec.js मधील Pre/Post Hooks आणि तपासणी',
        d: 'Group positive and negative tests with beforeEach setup and automatic afterEach failure screenshots.',
        L: [
          ['o', 'test.beforeEach -> new LoginPage(page) + openLoginPage()'],
          ['o', 'test.afterEach  -> captureScreenshot() + waitOnFailure() on fail'],
          ['o', 'TC-LGN-001 -> expect(page).toHaveURL(...)'],
          ['g', 'TC-LGN-002 -> expect(page).not.toHaveURL(...)'],
        ],
        T: 3,
      },
      {
        t: '4. ESLint Rules & GitHub Actions CI/CD',
        m: 'eslint.config.mjs आणि playwright.yml',
        d: 'Block test.only and undefined variables locally with ESLint and run Playwright automatically on Git push/PR.',
        L: [
          ['c', 'npm run lint:framework'],
          ['c', 'npx eslint tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js'],
          ['c', 'npm run lint:fix'],
          ['g', 'Step 8 complete! Ready for Step 9 (Advanced Framework Features)'],
        ],
        T: 4,
      },
    ],
    DX: [
      `<h3>1. What to Do &amp; Where Files Live <span class="mr">(काय करायचे आणि कुठे असतात?)</span></h3>
      <ol>
        <li>Reuse <code>AdmissionPage</code> + <code>baseFixture.js</code> + <code>dataGenerator.js</code> across departments by changing only the data file import (<code>mechanicalData.js</code> → <code>environmentalData.js</code>).</li>
        <li>Use <code>test.beforeEach</code> / <code>test.afterEach</code> when tests need per-test setup or failure screenshots.</li>
        <li>Run ESLint before committing code, and automate CI runs with <code>.github/workflows/playwright.yml</code>.</li>
      </ol>
      <p class="mr">१० विभागांसाठी १० वेळा वेगळा पेज कोड लिहायची गरज नसते — फक्त डेटा फाइल बदलली की तीच टेस्ट नवीन विभागासाठी चालते. तसेच ESLint कोडमधील चुका आधीच पकडतो.</p>
      ${codeBlock(`Testsuite/
├── .github/workflows/playwright.yml               ← CI pipeline (runs Playwright on Git push/PR)
├── eslint.config.mjs                              ← Code quality & Playwright lint rules
└── tests/
    ├── 1_loginPage/login.spec.js                  ← Example of beforeEach / afterEach / expect
    └── StartToEnd/
        ├── demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js
        └── demo_environmental_department/admission/generalUG_loopadmission.spec.js`)}`,

      `<h3>2. Example A: Scaling Admission to Environmental Department (Data-Driven Design)</h3>
      <p><b>Only line 6 changes</b> (<code>../environmentalData.js</code> instead of <code>../mechanicalData.js</code>), plus picking a random photo (<code>Photo1.png</code>–<code>Photo5.png</code>):</p>
      ${codeBlock(`import { test, expect } from '../../../../fixtures/baseFixture.js';
import path from 'path';
import config from '../../../../config/env.js';
import { AdmissionPage } from '../../../../pages/admissionPage.js';
import { generateAdmissionData } from '../../../../utils/dataGenerator.js';
import { departmentMeta } from '../environmentalData.js'; // <-- ONLY data file changed!

const program = departmentMeta.programName; // 'UG-Environmental Engineering'

test('Run Admission Application creation loop with Page Objects and Dynamic Data', async ({ loggedInPage }) => {
  const admissionPage = new AdmissionPage(loggedInPage);
  const pdfPath = path.resolve('data/file-sample_150kB.pdf');
  const signPath = path.resolve('data/download.png');

  await admissionPage.navigateToAdmissionForm();

  const loopCount = config.loopCount;
  for (let i = 0; i < loopCount; i++) {
    const data = generateAdmissionData();
    const randomPhotoNum = Math.floor(Math.random() * 5) + 1; // 1 to 5
    const imagePath = path.resolve(\`data/Photo\${randomPhotoNum}.png\`);

    await admissionPage.fillStep1BasicDetails(data, program);
    await admissionPage.fillStep2PersonalDetails(data);
    await admissionPage.fillStep3AddressDetails(data);
    await admissionPage.fillStep4ParentDetails(data);
    await admissionPage.fillStep5EducationDetails();
    await admissionPage.fillStep6ExamScoresAndUpload(pdfPath);
    await admissionPage.uploadAllDocuments(pdfPath, imagePath, signPath);
    await admissionPage.submitApplication();
  }
});`)}
      ${tipBox('Why Data-Driven Architecture Matters', 'Because every selector and workflow lives inside <code>AdmissionPage</code>, onboarding Mechanical, Civil, Electrical, or Environmental engineering requires <b>zero duplicate UI automation code</b> — only department metadata changes.')}
      <p class="mr">पहा किती सोपे आहे! <code>AdmissionPage</code>, <code>baseFixture.js</code>, आणि <code>generateAdmissionData</code> तेच वापरले — फक्त <code>../environmentalData.js</code> बदलले की तीच पूर्ण टेस्ट Environmental विभागासाठी तयार होते!</p>`,

      `<h3>3. Example B: Using <code>beforeEach</code>, <code>afterEach</code> &amp; <code>expect</code> (<code>login.spec.js</code>)</h3>
      ${codeBlock(`const { test, expect } = require('@playwright/test');
const config = require('../../config/env');
const { LoginPage } = require('../../pages/loginPage');
const { captureScreenshot, waitOnFailure } = require('../../utils/testUtils');

test.describe('Login module automation suite', () => {
  let loginPage;

  // PRE-CONDITION: Runs before EVERY test in this describe block
  test.beforeEach(async ({ page }, testInfo) => {
    testInfo.setTimeout(90_000);
    loginPage = new LoginPage(page);
    await loginPage.openLoginPage(config.baseURL);
  });

  // POST-CONDITION: Runs after EVERY test — saves screenshot if failed
  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== testInfo.expectedStatus) {
      await captureScreenshot(testInfo, page, 'login-failure');
      await waitOnFailure(testInfo, 15000);
    }
  });

  test('TC-LGN-001 positive login with valid credentials', async ({ page }) => {
    test.skip(!config.email || !config.password, 'Credentials are not configured.');
    await loginPage.login(config.email, config.password);
    await expect(page).toHaveURL(/dashboard|home|profile|account|admin/i, { timeout: 25_000 });
  });

  test('TC-LGN-002 invalid credentials show an error', async ({ page }) => {
    await loginPage.login('invalid@example.com', 'wrong-password');
    await expect(page).not.toHaveURL(/dashboard|home|profile|account/i);
  });
});`)}
      <ul>
        <li><code>test.describe(...)</code> groups related positive and negative test cases into one isolated suite.</li>
        <li><code>test.beforeEach</code> runs fresh before each test case (Notice <code>TC-LGN-001</code> &amp; <code>TC-LGN-002</code> each get a brand-new browser context!).</li>
        <li><code>testInfo.status !== testInfo.expectedStatus</code> is safer than checking <code>status === 'failed'</code> because it also respects timeouts and <code>test.fail()</code> annotations.</li>
      </ul>`,

      `<h3>4. ESLint Rules (<code>eslint.config.mjs</code>) &amp; GitHub Actions (<code>playwright.yml</code>)</h3>
      <table>
        <tr><th>Rule / CI Step</th><th>What It Prevents or Automates</th></tr>
        <tr><td><code>'no-undef': 'error'</code></td><td>Catches misspelled variable/import names immediately before runtime.</td></tr>
        <tr><td><code>'playwright/no-focused-test': 'error'</code></td><td>Blocks <code>test.only(...)</code> so one developer never accidentally disables CI tests for everyone else.</td></tr>
        <tr><td><code>'playwright/no-wait-for-timeout': 'warn'</code></td><td>Encourages smart waits instead of slow fixed sleeps inside <code>tests/**/*.js</code>.</td></tr>
        <tr><td><code>npm ci</code> (in GitHub Actions)</td><td>Clean reproducible install strictly from <code>package-lock.json</code> (faster &amp; safer than <code>npm install</code> in CI).</td></tr>
        <tr><td><code>npx playwright install --with-deps</code></td><td>Installs browser binaries PLUS required Linux OS shared libraries on Ubuntu CI runners.</td></tr>
        <tr><td><code>if: always()</code> on upload step</td><td>Ensures <code>reports/</code> still uploads to GitHub Actions artifacts even when a test fails!</td></tr>
      </table>
      ${codeBlock(`cd Testsuite
npm run lint:framework
npx eslint tests/StartToEnd/demo_mechanical_department/admission/final_generalUG_loopadmission.spec.js
npm run lint:fix`)}`,
    ],
    TR: [
      [1, 'Testsuite/', 0, ''],
      [1, '.github/workflows/', 1, ''],
      [1, 'playwright.yml', 2, 'CI pipeline'],
      [3, 'tests/1_loginPage/login.spec.js', 1, 'beforeEach / afterEach'],
      [2, 'tests/StartToEnd/', 1, ''],
      [2, 'environmentalData.js', 2, 'UG-Environmental Engineering'],
      [2, 'generalUG_loopadmission.spec.js', 2, 'random Photo1..5'],
      [1, 'eslint.config.mjs', 1, 'lint & Playwright rules'],
    ],
  },
];
