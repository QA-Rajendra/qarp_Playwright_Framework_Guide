import { fetchInstallCommands, initializeProjectScaffold } from '../../js/distributionApi.js';
import { escapeHtml, renderCodeBlock, renderStatusBadge } from './domHelpers.js';

export async function renderInstallPage(container, ctx) {
  container.innerHTML = `
    <div class="dist-card">
      <h2>Installation &amp; NPX CLI Command Generator</h2>
      <p class="sub">Configure your package manager, installation source, and starter template to generate ready-to-run commands for any new Playwright project.</p>
      <div class="dist-grid-3">
        <div class="dist-field">
          <label for="inst-manager">Package Manager</label>
          <select id="inst-manager">
            <option value="npm" selected>npm</option>
            <option value="pnpm">pnpm</option>
            <option value="yarn">yarn</option>
          </select>
        </div>
        <div class="dist-field">
          <label for="inst-source">Package Source</label>
          <select id="inst-source">
            <option value="registry" selected>NPM Registry</option>
            <option value="tarball">Local .tgz Archive</option>
            <option value="github">GitHub Repository</option>
            <option value="local">Local Folder Path</option>
          </select>
        </div>
        <div class="dist-field">
          <label for="inst-template">Scaffold Template</label>
          <select id="inst-template">
            <option value="standard" selected>standard (POM + ESLint + Smoke)</option>
            <option value="minimal">minimal (Core Config + Smoke)</option>
          </select>
        </div>
      </div>
      <div class="dist-actions-row">
        <label><input type="checkbox" id="inst-force"> Include <code>--force</code> (overwrite existing files)</label>
        <label><input type="checkbox" id="inst-dry"> Include <code>--dry-run</code> (preview only)</label>
      </div>
    </div>

    <div class="dist-grid-2">
      <div class="dist-card">
        <h3>1. Install Framework Package</h3>
        <div id="inst-cmd-box"></div>
        <h3 style="margin-top:14px;">2. Auto-Configure via NPX CLI</h3>
        <div id="inst-npx-box"></div>
        <h3 style="margin-top:14px;">3. Verify Setup</h3>
        <div id="inst-verify-box"></div>
      </div>

      <div class="dist-card">
        <h3>Interactive Destination Project Initializer</h3>
        <p class="sub">Preview or materialize an independent starter QA project under <code>backend/exports/projects/</code> using the exact NPX CLI engine.</p>
        <div class="dist-field">
          <label for="init-proj-name">Destination Project Name</label>
          <input id="init-proj-name" type="text" value="demo-billing-qa">
        </div>
        <div class="dist-actions-row">
          <button type="button" id="btn-dry-init">Preview Scaffold (Dry-Run)</button>
          <button type="button" id="btn-real-init" class="p">Initialize Project Now</button>
        </div>
        <div id="init-output" style="margin-top:12px;"></div>
      </div>
    </div>
  `;

  const managerEl = container.querySelector('#inst-manager');
  const sourceEl = container.querySelector('#inst-source');
  const templateEl = container.querySelector('#inst-template');
  const forceEl = container.querySelector('#inst-force');
  const dryEl = container.querySelector('#inst-dry');
  const initOutput = container.querySelector('#init-output');

  async function refreshCommands() {
    const res = await fetchInstallCommands({
      packageName: ctx.packageName,
      packageManager: managerEl.value,
      sourceMode: sourceEl.value,
      template: templateEl.value,
      force: forceEl.checked,
      dryRun: dryEl.checked,
    });
    ctx.setVersionBadge(res.version);
    renderCodeBlock(container.querySelector('#inst-cmd-box'), res.installCommand, '');
    renderCodeBlock(container.querySelector('#inst-npx-box'), res.npxInitCommand, '');
    renderCodeBlock(container.querySelector('#inst-verify-box'), res.verifyCommand, '');
  }

  [managerEl, sourceEl, templateEl, forceEl, dryEl].forEach((el) => {
    el.addEventListener('change', () => {
      refreshCommands().catch((err) => ctx.showError(err.message));
    });
  });

  async function runScaffold(isDryRun) {
    const projectName = container.querySelector('#init-proj-name').value.trim() || 'demo-billing-qa';
    const result = await initializeProjectScaffold({
      projectName,
      template: templateEl.value,
      packageName: ctx.packageName,
      force: forceEl.checked,
      dryRun: isDryRun,
    });
    initOutput.innerHTML = `
      <div class="dist-stat-box">
        <div>${renderStatusBadge(result.compatibility.compatible ? 'installed' : 'warning')} <b>${isDryRun ? 'Dry-Run Plan' : 'Initialized'}:</b> <code>${escapeHtml(result.targetDir)}</code></div>
        <ul style="margin:8px 0 0;padding-left:18px;">
          ${result.files.map((f) => `<li><code>[${escapeHtml(f.action)}]</code> ${escapeHtml(f.path)}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  container.querySelector('#btn-dry-init').addEventListener('click', () => {
    runScaffold(true).catch((err) => ctx.showError(err.message));
  });
  container.querySelector('#btn-real-init').addEventListener('click', () => {
    runScaffold(false).catch((err) => ctx.showError(err.message));
  });

  await refreshCommands();
}
