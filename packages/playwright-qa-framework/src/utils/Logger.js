const fs = require('fs');
const path = require('path');

const LogLevel = { DEBUG: 0, INFO: 1, WARN: 2, ERROR: 3 };

const Colors = {
  Reset: '\x1b[0m',
  Bright: '\x1b[1m',
  Gray: '\x1b[90m',
  Red: '\x1b[31m',
  Green: '\x1b[32m',
  Yellow: '\x1b[33m',
  Cyan: '\x1b[36m',
  Magenta: '\x1b[35m',
};

class Logger {
  /**
   * @param {string} [projectRoot=process.cwd()]
   */
  constructor(projectRoot = process.cwd()) {
    this.logsDir = path.resolve(projectRoot, 'reports', 'logs');
    this.executionLogFile = path.join(this.logsDir, 'execution.log');
    this.errorLogFile = path.join(this.logsDir, 'error.log');
  }

  get currentLevel() {
    const envLevel = (process.env.LOG_LEVEL || 'INFO').toUpperCase();
    return LogLevel[envLevel] !== undefined ? LogLevel[envLevel] : LogLevel.INFO;
  }

  _ensureLogsDirectory() {
    if (!fs.existsSync(this.logsDir)) {
      fs.mkdirSync(this.logsDir, { recursive: true });
    }
  }

  log(levelName, levelValue, message, tag = '', color = Colors.Reset, icon = '') {
    if (levelValue < this.currentLevel) return;
    const timestamp = new Date().toISOString();
    const tagPart = tag ? `[${tag}] ` : '';
    const fileEntry = `[${timestamp}] [${levelName}] ${tagPart}${message}\n`;

    if (levelValue >= LogLevel.ERROR) {
      console.error(`${color}${icon ? icon + ' ' : ''}[${levelName}] ${tagPart}${message}${Colors.Reset}`);
    } else {
      console.log(`${color}${icon ? icon + ' ' : ''}[${levelName}] ${tagPart}${message}${Colors.Reset}`);
    }

    try {
      this._ensureLogsDirectory();
      fs.appendFileSync(this.executionLogFile, fileEntry, 'utf8');
      if (levelValue >= LogLevel.ERROR) {
        fs.appendFileSync(this.errorLogFile, fileEntry, 'utf8');
      }
    } catch {
      // Skip disk write in read-only environments
    }
  }

  debug(message, tag = '') { this.log('DEBUG', LogLevel.DEBUG, message, tag, Colors.Gray, '🔍'); }
  info(message, tag = '') { this.log('INFO', LogLevel.INFO, message, tag, Colors.Cyan, 'ℹ️'); }
  success(message, tag = '') { this.log('SUCCESS', LogLevel.INFO, message, tag, Colors.Green, '✅'); }
  step(message, tag = '') { this.log('STEP', LogLevel.INFO, message, tag, Colors.Magenta, '⌛'); }
  warn(message, tag = '') { this.log('WARN', LogLevel.WARN, message, tag, Colors.Yellow, '⚠️'); }
  error(message, err = null, tag = '') {
    const details = err ? `\n${err.stack || err.message || String(err)}` : '';
    this.log('ERROR', LogLevel.ERROR, `${message}${details}`, tag, Colors.Red, '❌');
  }

  async attachLogToTest(testInfo, name = 'execution-log') {
    if (!testInfo || typeof testInfo.attach !== 'function') return;
    if (fs.existsSync(this.executionLogFile)) {
      await testInfo.attach(name, { path: this.executionLogFile, contentType: 'text/plain' });
    }
  }
}

const logger = new Logger();

module.exports = { LogLevel, Logger, logger };
