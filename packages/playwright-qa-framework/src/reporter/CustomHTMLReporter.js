const fs = require('fs');
const path = require('path');

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

class CustomHTMLReporter {
  constructor(options = {}) {
    this.options = options;
    this.testResults = [];
    this.startTime = new Date();
    this.suiteStats = { total: 0, passed: 0, failed: 0, skipped: 0, flaky: 0 };
    this.testStepsMap = new Map();
    this.testCounter = 0;
    this.outputDir = options.outputDir
      ? path.resolve(options.outputDir)
      : path.resolve(process.cwd(), 'reports', 'custom');
    this.runId = '';
  }

  onBegin(config, suite) {
    this.startTime = new Date();
    const now = this.startTime;
    const pad = (n) => String(n).padStart(2, '0');
    this.runId = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

    ['', 'screenshots', 'videos', 'traces'].forEach((sub) => {
      const dir = sub ? path.join(this.outputDir, sub) : this.outputDir;
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    });

    const totalTests = suite && typeof suite.allTests === 'function' ? suite.allTests().length : 0;
    console.log(`[QARP Reporter] Started: ${this.startTime.toLocaleString()} | Total Tests: ${totalTests}`);
  }

  onTestBegin(test) {
    this.testCounter += 1;
    this.testStepsMap.set(test.id, []);
    const file = test.location ? path.basename(test.location.file) : 'spec';
    const line = test.location ? test.location.line : 0;
    console.log(`[QARP Reporter] RUNNING: ${test.title} (${file}:${line})`);
  }

  onStepEnd(test, result, step) {
    if (step.category === 'test.step' || step.category === 'hook') {
      const steps = this.testStepsMap.get(test.id) || [];
      steps.push({
        title: step.title,
        category: step.category,
        duration: step.duration || 0,
        status: step.error ? 'failed' : 'passed',
        error: step.error ? (step.error.message || String(step.error)) : null,
      });
      this.testStepsMap.set(test.id, steps);
    }
  }

  onTestEnd(test, result) {
    this.suiteStats.total += 1;
    let status = 'passed';
    if (result.status === 'passed') {
      this.suiteStats.passed += 1;
    } else if (result.status === 'failed' || result.status === 'timedOut') {
      this.suiteStats.failed += 1;
      status = result.status === 'timedOut' ? 'timedOut' : 'failed';
    } else {
      this.suiteStats.skipped += 1;
      status = 'skipped';
    }

    const screenshots = [];
    let videoRelativePath = null;
    let traceRelativePath = null;

    if (Array.isArray(result.attachments)) {
      result.attachments.forEach((att, index) => {
        if (att.contentType && att.contentType.startsWith('image/')) {
          const fileName = `screenshot_${this.testCounter}_${index + 1}.png`;
          const destPath = path.join(this.outputDir, 'screenshots', fileName);
          if (att.path && fs.existsSync(att.path)) {
            fs.copyFileSync(att.path, destPath);
            screenshots.push({ name: att.name || `Screenshot ${screenshots.length + 1}`, path: `screenshots/${fileName}` });
          } else if (att.body) {
            fs.writeFileSync(destPath, att.body);
            screenshots.push({ name: att.name || `Screenshot ${screenshots.length + 1}`, path: `screenshots/${fileName}` });
          }
        } else if (att.contentType === 'video/webm' || (att.path && att.path.endsWith('.webm'))) {
          const fileName = `video_${this.testCounter}.webm`;
          const destPath = path.join(this.outputDir, 'videos', fileName);
          if (att.path && fs.existsSync(att.path)) {
            fs.copyFileSync(att.path, destPath);
            videoRelativePath = `videos/${fileName}`;
          }
        } else if (att.name === 'trace' || (att.path && att.path.endsWith('.zip'))) {
          const fileName = `trace_${this.testCounter}.zip`;
          const destPath = path.join(this.outputDir, 'traces', fileName);
          if (att.path && fs.existsSync(att.path)) {
            fs.copyFileSync(att.path, destPath);
            traceRelativePath = `traces/${fileName}`;
          }
        }
      });
    }

    this.testResults.push({
      id: `test-${this.testCounter}`,
      title: test.title,
      file: test.location ? path.relative(process.cwd(), test.location.file).replace(/\\/g, '/') : '',
      line: test.location ? test.location.line : 0,
      duration: result.duration || 0,
      status,
      error: result.error ? (result.error.message || String(result.error)) : null,
      steps: this.testStepsMap.get(test.id) || [],
      screenshots,
      video: videoRelativePath,
      trace: traceRelativePath,
    });
  }

  formatDuration(ms) {
    const secs = (ms / 1000).toFixed(2);
    return `${secs}s`;
  }

  generateHtml(summary) {
    const rows = summary.tests
      .map((item) => {
        const badgeColor = item.status === 'passed' ? '#2f9e44' : item.status === 'skipped' ? '#e67700' : '#c92a2a';
        const errorBlock = item.error ? `<pre>${escapeHtml(item.error)}</pre>` : '-';
        return `<tr>
          <td>${escapeHtml(item.title)}</td>
          <td><code>${escapeHtml(item.file)}:${item.line}</code></td>
          <td><span style="color:${badgeColor};font-weight:700">${escapeHtml(item.status.toUpperCase())}</span></td>
          <td>${this.formatDuration(item.duration)}</td>
          <td>${errorBlock}</td>
        </tr>`;
      })
      .join('\n');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>QARP Custom Test Report - ${escapeHtml(summary.runId)}</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 24px; background: #0d1117; color: #e6edf3; }
    .cards { display: flex; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; }
    .card { background: #161b22; border: 1px solid #30363d; border-radius: 8px; padding: 12px 18px; min-width: 120px; }
    table { width: 100%; border-collapse: collapse; background: #161b22; border: 1px solid #30363d; }
    th, td { padding: 10px; border-bottom: 1px solid #30363d; text-align: left; vertical-align: top; }
    pre { margin: 0; white-space: pre-wrap; color: #ff8787; font-size: 12px; }
  </style>
</head>
<body>
  <h1>QARP Playwright Execution Report</h1>
  <p>Run ID: <code>${escapeHtml(summary.runId)}</code> | Pass Rate: <b>${escapeHtml(summary.passRate)}%</b> | Duration: <b>${escapeHtml(summary.duration)}</b></p>
  <div class="cards">
    <div class="card"><div>Total</div><strong>${summary.stats.total}</strong></div>
    <div class="card"><div>Passed</div><strong>${summary.stats.passed}</strong></div>
    <div class="card"><div>Failed</div><strong>${summary.stats.failed}</strong></div>
    <div class="card"><div>Skipped</div><strong>${summary.stats.skipped}</strong></div>
  </div>
  <table>
    <thead><tr><th>Test</th><th>File</th><th>Status</th><th>Duration</th><th>Error</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;
  }

  onEnd() {
    const endTime = new Date();
    const durationMs = endTime.getTime() - this.startTime.getTime();
    const passRate = this.suiteStats.total > 0
      ? ((this.suiteStats.passed / this.suiteStats.total) * 100).toFixed(1)
      : '0.0';

    const html = this.generateHtml({
      stats: this.suiteStats,
      passRate,
      duration: this.formatDuration(durationMs),
      startTime: this.startTime.toLocaleString(),
      endTime: endTime.toLocaleString(),
      tests: this.testResults,
      runId: this.runId,
    });

    if (!fs.existsSync(this.outputDir)) fs.mkdirSync(this.outputDir, { recursive: true });
    fs.writeFileSync(path.join(this.outputDir, 'index.html'), html, 'utf8');
    fs.writeFileSync(path.join(this.outputDir, `report_${this.runId}.html`), html, 'utf8');
  }
}

module.exports = CustomHTMLReporter;
