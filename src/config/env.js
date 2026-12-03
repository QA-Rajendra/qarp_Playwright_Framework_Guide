const fs = require('fs');
const path = require('path');

/**
 * Loads dotenv safely if installed, or parses basic KEY=VALUE lines as fallback.
 * @param {string} envFilePath
 */
function loadDotenvFile(envFilePath) {
  if (!fs.existsSync(envFilePath)) {
    return;
  }

  try {
    const dotenv = require('dotenv');
    dotenv.config({ path: envFilePath, quiet: true });
    return;
  } catch {
    // Fallback parser when running without dotenv resolved yet
  }

  const lines = fs.readFileSync(envFilePath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let val = line.slice(eqIndex + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

/**
 * Resolves and validates QA framework runtime configuration for a consumer project.
 * @param {string} [projectRoot=process.cwd()]
 * @returns {object}
 */
function loadEnvConfig(projectRoot = process.cwd()) {
  const envPath = path.resolve(projectRoot, '.env');
  loadDotenvFile(envPath);

  const parseIntSafe = (value, fallback) => {
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
  };

  return {
    projectRoot,
    envPath,
    baseURL: (process.env.DEV_URL || process.env.BASE_URL || 'https://demo-erp.example.com/login').trim(),
    email: (process.env.DEV_EMAIL || process.env.EMAIL || 'demo.admin@example.com').trim(),
    password: process.env.DEV_PASSWORD || process.env.PASSWORD || 'DemoAdmin@123',
    username: (process.env.DEV_USERNAME || 'Demo Admin').trim(),
    studentEmail: (process.env.STUDENT_EMAIL || 'demo.student@example.com').trim(),
    studentPassword: process.env.STUDENT_PASSWORD || 'DemoPass@123',
    facultyEmail: (process.env.FACULTY_EMAIL || 'demo.faculty@example.com').trim(),
    facultyPassword: process.env.FACULTY_PASSWORD || 'DemoFaculty#123',
    staticOtp: (process.env.STATIC_OTP || '123456').trim(),
    dateButton: (process.env.DATE_BUTTON || 'Tuesday, December 1st,').trim(),
    dobDateButton: (process.env.DOB_DATE_BUTTON || process.env.DATE_BUTTON || 'Tuesday, December 1st,').trim(),
    loopCount: Math.max(1, parseIntSafe(process.env.LOOP_COUNT, 1)),
    slowMo: parseIntSafe(process.env.SLOWMO, 0),
    videoMode: (process.env.VIDEO_MODE || 'retain-on-failure').trim(),
    fastMode: process.env.FAST_MODE === 'true',
    cleanupOldReportsDays: parseIntSafe(process.env.CLEANUP_OLD_REPORTS_DAYS, 7),
    enableCleanup: process.env.ENABLE_CLEANUP !== 'false',
    enableNetworkInterceptor: process.env.ENABLE_NETWORK_INTERCEPTOR === 'true',
    testEnv: (process.env.TEST_ENV || 'dev').trim(),
  };
}

module.exports = {
  loadEnvConfig,
  get config() {
    return loadEnvConfig(process.cwd());
  },
};
