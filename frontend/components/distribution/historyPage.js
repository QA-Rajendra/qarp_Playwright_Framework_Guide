import { fetchHistory, recordHistory, removeHistoryRecord } from '../../js/distributionApi.js';
import { escapeHtml, formatTimestamp, renderStatusBadge } from './domHelpers.js';

export async function renderHistoryPage(container, ctx) {
  container.innerHTML = `
    <div class="dist-card">
      <h2>Framework Installation History</h2>
      <p class="sub">Audit package exports, automated UI project initializations, and external CLI installations across repositories.</p>
      <div class="dist-grid-3">
        <div class="dist-field">
          <label for="hist-search">Search Projects or Versions</label>
          <input id="hist-search" type="search" placeholder="Filter by project, method, version...">
        </div>
        <div class="dist-field">
          <label for="hist-status">Filter Status</label>
          <select id="hist-status">
            <option value="all" selected>All Events</option>
            <option value="installed">Installed</option>
            <option value="exported">Exported</option>
            <option value="updated">Updated</option>
            <option value="warning">Warning</option>
          </select>
        </div>
        <div class="dist-field">
          <label>Quick Refresh</label>
          <button type="button" id="btn-hist-refresh">Refresh Log</button>
        </div>
      </div>
    </div>

    <div class="dist-card">
      <h3>Record External CLI Installation</h3>
      <div class="dist-grid-3">
        <div class="dist-field">
          <label for="rec-project">Project Name</label>
          <input id="rec-project" type="text" placeholder="e.g. demo-finance-e2e">
        </div>
        <div class="dist-field">
          <label for="rec-method">Install Method</label>
          <select id="rec-method">
            <option value="npx init">npx init</option>
            <option value="npm install">npm install</option>
            <option value="npm update">npm update</option>
          </select>
        </div>
        <div class="dist-field">
          <label for="rec-notes">Notes</label>
          <input id="rec-notes" type="text" placeholder="Optional integration note">
        </div>
      </div>
      <button type="button" id="btn-add-history" class="p">Save Installation Entry</button>
    </div>

    <div class="dist-card">
      <div class="dist-table-wrap">
        <table class="dist-table">
          <thead>
            <tr>
              <th>Project</th>
              <th>Package &amp; Version</th>
              <th>Method / Template</th>
              <th>Status</th>
              <th>Timestamp</th>
              <th>Notes</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody id="hist-table-body"></tbody>
        </table>
      </div>
    </div>
  `;

  const searchInput = container.querySelector('#hist-search');
  const statusSelect = container.querySelector('#hist-status');
  const tbody = container.querySelector('#hist-table-body');

  async function loadAndPaint() {
    const data = await fetchHistory(searchInput.value, statusSelect.value);
    const records = data.records || [];
    if (!records.length) {
      tbody.innerHTML = '<tr><td colspan="7">No matching installation records found.</td></tr>';
      return;
    }

    tbody.innerHTML = records
      .map((item) => `
        <tr>
          <td><b>${escapeHtml(item.projectName)}</b><br><small><code>${escapeHtml(item.targetPath)}</code></small></td>
          <td><code>${escapeHtml(item.packageName)}</code><br><small>v${escapeHtml(item.version)}</small></td>
          <td>${escapeHtml(item.method)}<br><small>${escapeHtml(item.template)}</small></td>
          <td>${renderStatusBadge(item.status)}</td>
          <td>${escapeHtml(formatTimestamp(item.timestamp))}</td>
          <td>${escapeHtml(item.notes)}</td>
          <td><button type="button" class="hist-del-btn" data-id="${escapeHtml(item.id)}">Remove</button></td>
        </tr>
      `)
      .join('');

    tbody.querySelectorAll('.hist-del-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await removeHistoryRecord(btn.dataset.id);
          await loadAndPaint();
        } catch (err) {
          ctx.showError(err.message);
        }
      });
    });
  }

  searchInput.addEventListener('input', () => {
    loadAndPaint().catch((err) => ctx.showError(err.message));
  });
  statusSelect.addEventListener('change', () => {
    loadAndPaint().catch((err) => ctx.showError(err.message));
  });
  container.querySelector('#btn-hist-refresh').addEventListener('click', () => {
    loadAndPaint().catch((err) => ctx.showError(err.message));
  });

  container.querySelector('#btn-add-history').addEventListener('click', async () => {
    const projectName = container.querySelector('#rec-project').value.trim();
    if (!projectName) {
      ctx.showError('Please enter a project name to record.');
      return;
    }
    try {
      await recordHistory({
        projectName,
        packageName: ctx.packageName,
        method: container.querySelector('#rec-method').value,
        notes: container.querySelector('#rec-notes').value.trim() || 'Logged from Framework Distribution UI.',
      });
      container.querySelector('#rec-project').value = '';
      container.querySelector('#rec-notes').value = '';
      await loadAndPaint();
    } catch (err) {
      ctx.showError(err.message);
    }
  });

  await loadAndPaint();
}
