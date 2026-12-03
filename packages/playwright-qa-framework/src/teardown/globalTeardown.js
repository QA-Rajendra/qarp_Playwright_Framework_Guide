const { CleanupManager } = require('../utils/CleanupManager');
const { logger } = require('../utils/Logger');

/**
 * Playwright globalTeardown entrypoint for report pruning & pluggable cleanup handlers.
 */
async function globalTeardown() {
  const manager = new CleanupManager({ reuseActiveRun: true });
  const summary = await manager.performGlobalTeardown();
  logger.info(
    `Global teardown finished (cleaned=${summary.cleaned}, skipped=${summary.skipped}).`,
    'Teardown'
  );
  return summary;
}

module.exports = globalTeardown;
