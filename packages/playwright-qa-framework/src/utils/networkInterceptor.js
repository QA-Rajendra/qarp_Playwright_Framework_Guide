const { logger } = require('./Logger');

/**
 * Attaches lightweight fetch/XHR request & failed response monitoring when enabled.
 * @param {import('@playwright/test').Page} page
 * @param {{ enabled?: boolean }} [options]
 */
async function attachNetworkInterceptor(page, options = {}) {
  const isEnabled = options.enabled ?? (process.env.ENABLE_NETWORK_INTERCEPTOR === 'true');
  const captured = [];

  if (!isEnabled || !page || typeof page.on !== 'function') {
    return { captured, assertNoServerErrors: () => {} };
  }

  page.on('response', (response) => {
    const req = response.request();
    const resourceType = req.resourceType();
    if (resourceType !== 'fetch' && resourceType !== 'xhr') return;

    const entry = {
      url: response.url(),
      method: req.method(),
      status: response.status(),
      timestamp: new Date().toISOString(),
    };
    captured.push(entry);

    if (entry.status >= 500) {
      logger.error(`Server ${entry.status} on ${entry.method} ${entry.url}`, null, 'Network');
    } else if (entry.status >= 400) {
      logger.warn(`Client ${entry.status} on ${entry.method} ${entry.url}`, 'Network');
    }
  });

  return {
    captured,
    assertNoServerErrors() {
      const errors = captured.filter((item) => item.status >= 500);
      if (errors.length > 0) {
        throw new Error(`Detected ${errors.length} server error response(s): ${errors[0].url}`);
      }
    },
  };
}

module.exports = { attachNetworkInterceptor };
