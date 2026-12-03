import { fetchOverview, fetchPackageFile } from '../../js/distributionApi.js';
import { escapeHtml, formatBytes, renderCodeBlock } from './domHelpers.js';

export async function renderOverviewPage(container, ctx) {
  const overview = await fetchOverview();
  const { packageMeta, separationSummary, coreFiles, templateFiles } = overview;
  ctx.setVersionBadge(packageMeta.version);

  const exportEntries = Object.entries(packageMeta.exports || {})
    .map(([subpath, target]) => `<tr><td><code>${escapeHtml(ctx.packageName)}${subpath === '.' ? '' : escapeHtml(subpath.slice(1))}</code></td><td><code>${escapeHtml(target)}</code></td></tr>`)
    .join('');

  container.innerHTML = `
    <div class="dist-card">
      <h2>Package Architecture &amp; Separation of Concerns</h2>
      <p class="sub">Reusable framework utilities live inside <code>packages/playwright-qa-framework/src/</code> while consumer tests, test data, and <code>.env</code> configs remain strictly project-specific.</p>
      <div class="dist-grid-3">
        <div class="dist-stat-box"><small>Package Name</small><strong>${escapeHtml(ctx.packageName)}</strong></div>
        <div class="dist-stat-box"><small>Current Version</small><strong>v${escapeHtml(packageMeta.version)}</strong></div>
        <div class="dist-stat-box"><small>Core / Template Files</small><strong>${separationSummary.coreModulesCount} core / ${separationSummary.templateFilesCount} starter</strong></div>
      </div>
    </div>

    <div class="dist-grid-2">
      <div class="dist-card">
        <h3>1. Reusable Core Package Layer</h3>
        <p>${escapeHtml(separationSummary.coreLayer)}</p>
        <ul class="dist-file-list" id="overview-core-list"></ul>
      </div>
      <div class="dist-card">
        <h3>2. Project-Specific Starter Templates</h3>
        <p>${escapeHtml(separationSummary.projectLayer)}</p>
        <ul class="dist-file-list" id="overview-template-list"></ul>
      </div>
    </div>

    <div class="dist-card">
      <h3>Source File Live Inspector</h3>
      <p class="sub" id="overview-file-caption">Select any core or template file above to inspect its live source code.</p>
      <div id="overview-code-viewer"></div>
    </div>

    <div class="dist-card">
      <h3>NPM Package Subpath Exports</h3>
      <div class="dist-table-wrap">
        <table class="dist-table">
          <thead><tr><th>Consumer Import Path</th><th>Package Entry File</th></tr></thead>
          <tbody>${exportEntries}</tbody>
        </table>
      </div>
    </div>
  `;

  const coreList = container.querySelector('#overview-core-list');
  const templateList = container.querySelector('#overview-template-list');
  const caption = container.querySelector('#overview-file-caption');
  const viewer = container.querySelector('#overview-code-viewer');

  async function inspectFile(fileObj, clickedBtn) {
    container.querySelectorAll('.dist-file-btn.on').forEach((btn) => btn.classList.remove('on'));
    if (clickedBtn) clickedBtn.classList.add('on');
    caption.textContent = `${fileObj.path} (${formatBytes(fileObj.sizeBytes)}) — ${fileObj.role}`;
    const data = await fetchPackageFile(fileObj.path);
    const labelComment = fileObj.path.endsWith('.js') ? `// ${fileObj.path}` : '';
    renderCodeBlock(viewer, data.content, labelComment);
  }

  function populateFileButtons(targetUl, files) {
    files.forEach((fileObj) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dist-file-btn';
      btn.innerHTML = `<code>${escapeHtml(fileObj.path)}</code><span>${escapeHtml(fileObj.role)}</span>`;
      btn.addEventListener('click', () => {
        inspectFile(fileObj, btn).catch((err) => ctx.showError(err.message));
      });
      li.appendChild(btn);
      targetUl.appendChild(li);
    });
  }

  populateFileButtons(coreList, coreFiles);
  populateFileButtons(templateList, templateFiles);

  const defaultFile = coreFiles.find((f) => f.path === 'src/fixtures/baseFixture.js') || coreFiles[0];
  if (defaultFile) {
    const firstBtn = coreList.querySelector('.dist-file-btn');
    await inspectFile(defaultFile, firstBtn);
  }
}
