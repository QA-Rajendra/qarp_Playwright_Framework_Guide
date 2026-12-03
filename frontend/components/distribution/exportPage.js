import { fetchOverview, exportFrameworkTarball } from '../../js/distributionApi.js';
import { escapeHtml, formatBytes, formatTimestamp, renderCodeBlock } from './domHelpers.js';

export async function renderExportPage(container, ctx) {
  const overview = await fetchOverview();
  ctx.setVersionBadge(overview.packageMeta.version);

  container.innerHTML = `
    <div class="dist-card">
      <h2>Export Reusable Playwright QA Framework</h2>
      <p class="sub">Packages fixtures, BasePage, LoginPage, Logger, WaitUtils, data generator, date helper, verification utils, CleanupManager, tag utils, network interceptor, CustomHTMLReporter, globalTeardown, CLI, and templates into an installable NPM <code>.tgz</code> tarball.</p>
      <div class="dist-actions-row">
        <button type="button" id="btn-export-tarball" class="p">Generate NPM Package (.tgz)</button>
        <span class="dist-pill ok">${escapeHtml(ctx.packageName)} @ v${escapeHtml(overview.packageMeta.version)}</span>
      </div>
      <div id="export-result" class="dist-actions-row is-hidden"></div>
      <div id="export-command-box" style="margin-top:12px;"></div>
    </div>

    <div class="dist-grid-2">
      <div class="dist-card">
        <h3>Included Reusable Components</h3>
        <div class="dist-table-wrap">
          <table class="dist-table">
            <thead><tr><th>Module</th><th>Size</th><th>Responsibility</th></tr></thead>
            <tbody>
              ${overview.coreFiles.map((f) => `<tr><td><code>${escapeHtml(f.path)}</code></td><td>${formatBytes(f.sizeBytes)}</td><td>${escapeHtml(f.role)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="dist-card">
        <h3>Generated Tarball Archives (.tgz)</h3>
        <div id="exports-archive-list"></div>
      </div>
    </div>
  `;

  const resultBox = container.querySelector('#export-result');
  const commandBox = container.querySelector('#export-command-box');
  const archiveList = container.querySelector('#exports-archive-list');
  const exportBtn = container.querySelector('#btn-export-tarball');

  function renderArchives(archives) {
    if (!archives.length) {
      archiveList.innerHTML = '<p class="sub">No exported .tgz archives yet. Click "Generate NPM Package (.tgz)" above to create one using npm pack.</p>';
      return;
    }
    archiveList.innerHTML = `
      <div class="dist-table-wrap">
        <table class="dist-table">
          <thead><tr><th>Archive</th><th>Size</th><th>Created</th><th>Action</th></tr></thead>
          <tbody>
            ${archives.map((item) => `
              <tr>
                <td><code>${escapeHtml(item.filename)}</code></td>
                <td>${formatBytes(item.sizeBytes)}</td>
                <td>${escapeHtml(formatTimestamp(item.createdAt))}</td>
                <td><a class="audio-dl" href="${escapeHtml(item.downloadUrl)}" download="${escapeHtml(item.filename)}">Download .tgz</a></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  renderArchives(overview.existingExports || []);
  const defaultTarName = `${ctx.packageName.replace('@', '').replace('/', '-')}-${overview.packageMeta.version}.tgz`;
  renderCodeBlock(commandBox, `npm install ./${defaultTarName}\nnpm install -D @playwright/test`, '');

  exportBtn.addEventListener('click', async () => {
    exportBtn.disabled = true;
    exportBtn.textContent = 'Packing .tgz archive...';
    try {
      const packed = await exportFrameworkTarball({ packageName: ctx.packageName });
      resultBox.classList.remove('is-hidden');
      resultBox.innerHTML = `
        <span class="dist-pill ok">Packed ${escapeHtml(packed.filename)} (${formatBytes(packed.sizeBytes)}, ${packed.entryCount} files)</span>
        <a class="audio-dl" href="${escapeHtml(packed.downloadUrl)}" download="${escapeHtml(packed.filename)}">Download ${escapeHtml(packed.filename)}</a>
      `;
      renderCodeBlock(
        commandBox,
        `${packed.installFromTarballCommand}\nnpm install -D @playwright/test\nnpx ${ctx.packageName} init`,
        ''
      );
      const updated = await fetchOverview();
      renderArchives(updated.existingExports || []);
    } catch (err) {
      ctx.showError(err.message);
    } finally {
      exportBtn.disabled = false;
      exportBtn.textContent = 'Generate NPM Package (.tgz)';
    }
  });
}
