import { fetchDependencies, runCompatibilityCheck } from '../../js/distributionApi.js';
import { escapeHtml, renderCodeBlock, renderStatusBadge } from './domHelpers.js';

function buildDepRows(depMap, typeLabel) {
  return Object.entries(depMap || {})
    .map(([name, ver]) => `<tr><td><code>${escapeHtml(name)}</code></td><td><code>${escapeHtml(ver)}</code></td><td>${escapeHtml(typeLabel)}</td></tr>`)
    .join('');
}

export async function renderDependenciesPage(container, ctx) {
  const report = await fetchDependencies();
  ctx.setVersionBadge(report.version);

  const customPkgSnippet = JSON.stringify(
    {
      dependencies: {
        [ctx.packageName]: `^${report.version}`,
      },
      devDependencies: report.recommendedDevDependencies,
      scripts: {
        test: 'npx playwright test',
        'test:headed': 'npx playwright test --headed',
        'qa:doctor': 'npx qarp-qa doctor',
      },
    },
    null,
    2
  );

  container.innerHTML = `
    <div class="dist-grid-2">
      <div class="dist-card">
        <h2>Required Package Dependencies</h2>
        <p class="sub">Engine requirement: <code>Node ${escapeHtml(report.engines?.node || '>=18.0.0')}</code></p>
        <div class="dist-table-wrap">
          <table class="dist-table">
            <thead><tr><th>Package</th><th>Version Range</th><th>Section</th></tr></thead>
            <tbody>
              ${buildDepRows({ [ctx.packageName]: `^${report.version}` }, 'framework package')}
              ${buildDepRows(report.dependencies, 'dependencies (bundled)')}
              ${buildDepRows(report.peerDependencies, 'peerDependencies')}
              ${buildDepRows({ eslint: report.recommendedDevDependencies.eslint }, 'devDependencies (optional)')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="dist-card">
        <h3>Consumer <code>package.json</code> Integration</h3>
        <p class="sub">Add this block or run the install command to integrate the QA framework cleanly into another project.</p>
        <div id="deps-pkg-snippet"></div>
        <div id="deps-install-cmd" style="margin-top:10px;"></div>
      </div>
    </div>

    <div class="dist-card">
      <h3>Dependency Compatibility &amp; Conflict Analyzer</h3>
      <p class="sub">Validate Node.js, Playwright peer versions, and CommonJS/ESM compatibility before installing into an existing repo.</p>
      <div class="dist-grid-3">
        <div class="dist-field">
          <label for="compat-node">Destination Node.js Version</label>
          <input id="compat-node" type="text" value="${escapeHtml(report.compatibility.nodeVersion)}">
        </div>
        <div class="dist-field">
          <label for="compat-pw">Destination @playwright/test</label>
          <input id="compat-pw" type="text" value="^1.48.0" placeholder="e.g. ^1.48.0 or leave blank">
        </div>
        <div class="dist-field">
          <label for="compat-mod">Package Module Type</label>
          <select id="compat-mod">
            <option value="commonjs" selected>commonjs (recommended)</option>
            <option value="module">module (ESM project)</option>
          </select>
        </div>
      </div>
      <div class="dist-field">
        <label for="compat-json">Optional: Paste Existing Target package.json (overrides inputs above)</label>
        <textarea id="compat-json" rows="4" placeholder='{"name":"existing-app","devDependencies":{"@playwright/test":"^1.42.0"}}'></textarea>
      </div>
      <button type="button" id="btn-run-compat" class="p">Analyze Compatibility</button>
      <div id="compat-output" style="margin-top:12px;"></div>
    </div>
  `;

  renderCodeBlock(container.querySelector('#deps-pkg-snippet'), customPkgSnippet, '');
  renderCodeBlock(
    container.querySelector('#deps-install-cmd'),
    `npm install ${ctx.packageName}\nnpm install -D @playwright/test`,
    ''
  );

  const compatOut = container.querySelector('#compat-output');
  function showCompatResult(res) {
    const itemsHtml = res.issues.length
      ? `<ul style="margin:8px 0 0;padding-left:18px;">${res.issues.map((i) => `<li>${renderStatusBadge(i.severity === 'error' ? 'conflict' : 'warning')} <b>${escapeHtml(i.package)}:</b> ${escapeHtml(i.message)} <br><small>Fix: <code>${escapeHtml(i.recommendation)}</code></small></li>`).join('')}</ul>`
      : '<p style="margin:8px 0 0;">All Node.js, Playwright peer dependency, and module checks passed cleanly.</p>';

    compatOut.innerHTML = `
      <div class="dist-stat-box">
        <div>Status: ${renderStatusBadge(res.status)} | Node ${escapeHtml(res.nodeVersion)} (requires <code>${escapeHtml(res.requiredNode)}</code>)</div>
        ${itemsHtml}
      </div>
    `;
  }

  showCompatResult(report.compatibility);

  container.querySelector('#btn-run-compat').addEventListener('click', async () => {
    try {
      const payload = {
        nodeVersion: container.querySelector('#compat-node').value.trim(),
        playwrightVersion: container.querySelector('#compat-pw').value.trim(),
        moduleType: container.querySelector('#compat-mod').value,
        packageJsonText: container.querySelector('#compat-json').value.trim(),
      };
      const result = await runCompatibilityCheck(payload);
      showCompatResult(result);
    } catch (err) {
      ctx.showError(err.message);
    }
  });
}
