const fs = require('fs');
const path = require('path');
const { logger } = require('./Logger');
const { loadEnvConfig } = require('../config/env');

class CleanupManager {
  constructor(options = {}) {
    this.projectRoot = options.projectRoot || process.cwd();
    this.manifestPath = path.resolve(this.projectRoot, 'test-results', '.cleanup-manifest.json');
    this.handlers = new Map();
    this.records = [];
    if (options.reuseActiveRun) {
      this._loadManifest();
    }
  }

  registerHandler(recordType, handlerFn) {
    if (typeof handlerFn === 'function') {
      this.handlers.set(recordType, handlerFn);
    }
  }

  register(recordType, payload) {
    const entry = {
      type: recordType,
      payload,
      createdAt: new Date().toISOString(),
    };
    this.records.push(entry);
    this._saveManifest();
    return entry;
  }

  _loadManifest() {
    if (!fs.existsSync(this.manifestPath)) return;
    try {
      const parsed = JSON.parse(fs.readFileSync(this.manifestPath, 'utf8'));
      if (Array.isArray(parsed)) this.records = parsed;
    } catch {
      this.records = [];
    }
  }

  _saveManifest() {
    try {
      const dir = path.dirname(this.manifestPath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(this.manifestPath, JSON.stringify(this.records, null, 2), 'utf8');
    } catch (err) {
      logger.warn(`Failed to persist cleanup manifest: ${err.message}`, 'Cleanup');
    }
  }

  purgeStaleReports(keepLatestCount = 5) {
    const customDir = path.resolve(this.projectRoot, 'reports', 'custom');
    if (!fs.existsSync(customDir)) return 0;

    const reportFiles = fs
      .readdirSync(customDir)
      .filter((name) => /^report_.+\.html$/i.test(name))
      .map((name) => {
        const fullPath = path.join(customDir, name);
        return { name, fullPath, mtimeMs: fs.statSync(fullPath).mtimeMs };
      })
      .sort((a, b) => b.mtimeMs - a.mtimeMs);

    let removed = 0;
    for (let i = keepLatestCount; i < reportFiles.length; i++) {
      fs.unlinkSync(reportFiles[i].fullPath);
      removed++;
    }
    if (removed > 0) {
      logger.info(`Purged ${removed} stale HTML report file(s).`, 'Cleanup');
    }
    return removed;
  }

  async performGlobalTeardown() {
    const cfg = loadEnvConfig(this.projectRoot);
    this.purgeStaleReports(5);

    if (!cfg.enableCleanup || this.records.length === 0) {
      return { cleaned: 0, skipped: !cfg.enableCleanup };
    }

    let cleaned = 0;
    for (const record of this.records) {
      const handler = this.handlers.get(record.type);
      if (handler) {
        try {
          await handler(record.payload);
          cleaned++;
        } catch (err) {
          logger.warn(`Cleanup handler failed for ${record.type}: ${err.message}`, 'Cleanup');
        }
      }
    }
    return { cleaned, skipped: false };
  }
}

const cleanupManager = new CleanupManager();

module.exports = { CleanupManager, cleanupManager };
