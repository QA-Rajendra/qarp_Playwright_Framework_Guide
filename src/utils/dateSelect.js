const { loadEnvConfig } = require('../config/env');

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Resolves a calendar date button locator supporting React DayPicker weekday mismatches.
 * @param {import('@playwright/test').Page} page
 * @param {string} [dateButtonName]
 * @param {{ allowAnyWeekday?: boolean }} [options]
 */
function getDateButtonLocator(page, dateButtonName, { allowAnyWeekday = false } = {}) {
  const cfg = loadEnvConfig();
  const targetName = dateButtonName || cfg.dateButton;
  const exactBtn = page.getByRole('button', { name: targetName });

  if (!allowAnyWeekday || typeof targetName !== 'string') {
    return exactBtn;
  }

  const monthDayMatch = targetName.match(/,\s*(.+)$/);
  if (!monthDayMatch) {
    return exactBtn;
  }

  const monthDayPattern = new RegExp(`,\\s*${escapeRegExp(monthDayMatch[1])}`, 'i');
  return exactBtn.or(page.getByRole('button', { name: monthDayPattern })).first();
}

async function selectCalendarDate(page, dateButtonName, options = {}) {
  const button = getDateButtonLocator(page, dateButtonName, options);
  await button.waitFor({ state: 'visible', timeout: 10_000 });
  await button.click();
}

module.exports = {
  escapeRegExp,
  getDateButtonLocator,
  selectCalendarDate,
};
