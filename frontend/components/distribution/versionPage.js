import { fetchVersions, bumpVersion } from '../../js/distributionApi.js';
import { escapeHtml, formatTimestamp, renderCodeBlock, renderStatusBadge } from './domHelpers.js';

export async function renderVersionPage(container, ctx) {
  let info = await fetchVersions();
  ctx.setVersionBadge(info.currentVersion);

  container.innerHTML = `
    <div class="dist-grid-2">
      <div class="dist-card">
        <h2>Framework Version Management</h2>
        <p class="sub">Central semantic versioning allows independent projects to adopt bug fixes and new utilities via <code>npm update</code> without copying framework files.</p>
        <div class="dist-grid-3">
          <div class="dist-stat-box"><small>Active Version</small><strong id="ver-current">v${escapeHtml(info.currentVersion)}</strong></div>
          <div class="dist-stat-box"><small>Node Requirement</small><strong>${escapeHtml(info.engines?.node || '>=18.0.0')}</strong></div>
          <div class="dist-stat-box"><small>Playwright Peer</small><strong>${escapeHtml(info.peerDependencies?.['@playwright/test'] || '^1.48.0')}</strong></div>
        </div>
        <h3 style="margin-top:16px;">Consumer Project Upgrade Commands</h3>
        <div id="ver-upgrade-cmds"></div>
      </div>

      <div class="dist-card">
        <h3>Release New Package Version</h3>
        <div class="dist-field">
          <label for="ver-bump-type">Semantic Release Type</label>
          <select id="ver-bump-type">
            <option value="patch" selected>patch (bug fixes, backward compatible)</option>
            <option value="minor">minor (new helpers/fixtures, non-breaking)</option>
            <option value="major">major (breaking API/Playwright peer change)</option>
          </select>
        </div>
        <div class="dist-field">
          <label for="ver-release-notes">Release Notes</label>
          <textarea id="ver-release-notes" rows="3" placeholder="Describe improvements included in this framework version..."></textarea>
        </div>
        <button type="button" id="btn-bump-version" class="p">Bump Version</button>
      </div>
    </div>

    <div class="dist-card">
      <h3>Release History &amp; Changelog</h3>
      <div class="dist-table-wrap">
        <table class="dist-table">
          <thead><tr><th>Version</th><th>Type</th><th>Release Date</th><th>Notes</th></tr></thead>
          <tbody id="ver-changelog-body"></tbody>
        </table>
      </div>
    </div>
  `;

  function paintVersionData(data) {
    container.querySelector('#ver-current').textContent = `v${data.currentVersion}`;
    ctx.setVersionBadge(data.currentVersion);
    renderCodeBlock(
      container.querySelector('#ver-upgrade-cmds'),
      `npm outdated ${ctx.packageName}\nnpm update ${ctx.packageName}\nnpm install ${ctx.packageName}@latest`,
      ''
    );

    const tbody = container.querySelector('#ver-changelog-body');
    tbody.innerHTML = (data.releases || [])
      .map((rel) => `
        <tr>
          <td><code>v${escapeHtml(rel.version)}</code></td>
          <td>${renderStatusBadge(rel.breaking ? 'warning' : 'compatible')} ${escapeHtml(rel.type)}</td>
          <td>${escapeHtml(formatTimestamp(rel.date))}</td>
          <td>${escapeHtml(rel.notes)}</td>
        </tr>
      `)
      .join('');
  }

  paintVersionData(info);

  const bumpBtn = container.querySelector('#btn-bump-version');
  bumpBtn.addEventListener('click', async () => {
    bumpBtn.disabled = true;
    try {
      const releaseType = container.querySelector('#ver-bump-type').value;
      const notes = container.querySelector('#ver-release-notes').value;
      info = await bumpVersion(releaseType, notes);
      container.querySelector('#ver-release-notes').value = '';
      paintVersionData(info);
    } catch (err) {
      ctx.showError(err.message);
    } finally {
      bumpBtn.disabled = false;
    }
  });
}
