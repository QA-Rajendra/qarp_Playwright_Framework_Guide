const fs = require('fs');
const path = require('path');

function hasStoredSession(projectRoot = process.cwd(), maxAgeMs = 2 * 60 * 60 * 1000) {
  const authFile = path.resolve(projectRoot, '.auth', 'session.json');
  if (!fs.existsSync(authFile)) return false;
  try {
    const stats = fs.statSync(authFile);
    return Date.now() - stats.mtimeMs < maxAgeMs;
  } catch {
    return false;
  }
}

function clearStoredSession(projectRoot = process.cwd()) {
  const authFile = path.resolve(projectRoot, '.auth', 'session.json');
  if (fs.existsSync(authFile)) {
    fs.unlinkSync(authFile);
    return true;
  }
  return false;
}

async function navigateWithAuthCheck(page, targetUrl, loginPathPattern = /\/login/i) {
  await page.goto(targetUrl, { waitUntil: 'domcontentloaded' });
  return !loginPathPattern.test(page.url());
}

module.exports = {
  hasStoredSession,
  clearStoredSession,
  navigateWithAuthCheck,
};
