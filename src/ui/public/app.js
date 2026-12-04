const THEME_KEY = 'qarp_ui_theme';

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const el = document.createElement('textarea');
  el.value = text;
  el.style.position = 'fixed';
  el.style.opacity = '0';
  document.body.appendChild(el);
  el.select();
  document.execCommand('copy');
  document.body.removeChild(el);
}

function renderCodeBox(container, title, content) {
  container.innerHTML = '';
  const frame = document.createElement('div');
  frame.className = 'vscode-block';

  const bar = document.createElement('div');
  bar.className = 'vscode-bar';
  const titleSpan = document.createElement('span');
  titleSpan.textContent = title;
  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'copy-btn';
  copyBtn.textContent = 'Copy';
  copyBtn.addEventListener('click', async () => {
    await copyText(content);
    copyBtn.textContent = 'Copied!';
    setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1400);
  });
  bar.appendChild(titleSpan);
  bar.appendChild(copyBtn);

  const pre = document.createElement('pre');
  pre.className = 'vscode-pre';
  const code = document.createElement('code');
  code.textContent = content;
  pre.appendChild(code);

  frame.appendChild(bar);
  frame.appendChild(pre);
  container.appendChild(frame);
}

async function apiJson(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    },
  });
  const payload = await res.json();
  if (!res.ok || !payload.success) {
    throw new Error(payload.message || 'API request failed');
  }
  return payload.data;
}

function initTheme(toggleBtn) {
  const apply = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    toggleBtn.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
  };
  let saved = 'dark';
  try {
    saved = window.localStorage.getItem(THEME_KEY) || 'dark';
  } catch {
    saved = 'dark';
  }
  apply(saved);
  toggleBtn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try { window.localStorage.setItem(THEME_KEY, next); } catch { /* ignore */ }
    apply(next);
  });
}

function statusPill(ok, label) {
  const cls = ok ? 'ok' : 'warn';
  return `<span class="dist-pill ${cls}">${esc(label)}</span>`;
}

document.addEventListener('DOMContentLoaded', () => {
  const view = document.getElementById('ui-view');
  const alertBox = document.getElementById('ui-alert');
  const tabs = document.getElementById('ui-tabs');
  const hdrPath = document.getElementById('hdr-project-path');
  const hdrVersion = document.getElementById('hdr-pkg-version');
  const hdrStatus = document.getElementById('hdr-status-pill');

  initTheme(document.getElementById('theme-toggle'));

  let activePage = 'dashboard';
  let statusData = null;

  function showAlert(msg, isError = false) {
    if (!msg) {
      alertBox.classList.add('is-hidden');
      alertBox.textContent = '';
      return;
    }
    alertBox.classList.remove('is-hidden');
    alertBox.classList.toggle('is-error', isError);
    alertBox.textContent = msg;
  }

  async function refreshStatus() {
    statusData = await apiJson('/api/project/status');
    hdrPath.textContent = statusData.projectRoot;
    hdrVersion.textContent = `v${statusData.frameworkMeta.version}`;
    const ready = statusData.doctor.hasPlaywrightConfig && statusData.doctor.compatibility.compatible;
    hdrStatus.className = `dist-pill ${ready ? 'ok' : 'warn'}`;
    hdrStatus.textContent = ready ? 'READY' : 'NEEDS SETUP';
    return statusData;
  }

  function renderDashboard() {
    const { doctor, projectFiles, reports } = statusData;
    const missingSetup = !doctor.hasPlaywrightConfig || !doctor.hasEnvFile;

    view.innerHTML = `
      <div class="dist-card">
        <h2>Project Integration Overview</h2>
        <p class="sub">Running inside <code>${esc(statusData.projectRoot)}</code> using reusable package <code>${esc(statusData.frameworkMeta.name)}</code>.</p>
        <div class="dist-grid-3">
          <div class="dist-stat-box"><small>package.json</small>${statusPill(doctor.hasPackageJson, doctor.hasPackageJson ? 'FOUND' : 'MISSING')}</div>
          <div class="dist-stat-box"><small>playwright.config.js</small>${statusPill(doctor.hasPlaywrightConfig, doctor.hasPlaywrightConfig ? 'CONFIGURED' : 'NOT CONFIGURED')}</div>
          <div class="dist-stat-box"><small>.env Runtime Config</small>${statusPill(doctor.hasEnvFile, doctor.hasEnvFile ? 'CONFIGURED' : 'NOT CONFIGURED')}</div>
        </div>
        <div class="dist-actions-row">
          ${missingSetup ? '<button type="button" id="dash-auto-init" class="p">Auto-Configure Project Now</button>' : ''}
          <button type="button" id="dash-syntax-btn">Run Syntax Check</button>
          ${reports.customReady ? `<a class="audio-dl" href="${esc(reports.customUrl)}" target="_blank">Open Custom HTML Report</a>` : ''}
          ${reports.resultsReady ? `<a class="audio-dl" href="${esc(reports.resultsUrl)}" target="_blank">Open Playwright Report</a>` : ''}
        </div>
      </div>

      <div class="dist-grid-2">
        <div class="dist-card">
          <h3>Project Files (${projectFiles.length})</h3>
          <ul class="dist-file-list" id="proj-file-list"></ul>
        </div>
        <div class="dist-card">
          <h3 id="proj-viewer-title">Source Viewer</h3>
          <div id="proj-code-viewer"></div>
        </div>
      </div>
    `;

    const autoInitBtn = view.querySelector('#dash-auto-init');
    if (autoInitBtn) {
      autoInitBtn.addEventListener('click', async () => {
        try {
          await apiJson('/api/project/init', {
            method: 'POST',
            body: JSON.stringify({ template: 'standard', force: false, dryRun: false }),
          });
          showAlert('Project auto-configured cleanly with Playwright config, fixtures, POM template, .env, and smoke test!');
          await refreshStatus();
          renderDashboard();
        } catch (err) {
          showAlert(err.message, true);
        }
      });
    }

    view.querySelector('#dash-syntax-btn').addEventListener('click', () => switchPage('syntax'));

    const listEl = view.querySelector('#proj-file-list');
    const viewer = view.querySelector('#proj-code-viewer');
    const viewerTitle = view.querySelector('#proj-viewer-title');

    async function loadFile(relPath, btn) {
      listEl.querySelectorAll('.dist-file-btn.on').forEach((b) => b.classList.remove('on'));
      if (btn) btn.classList.add('on');
      const data = await apiJson(`/api/project/file?scope=project&path=${encodeURIComponent(relPath)}`);
      viewerTitle.textContent = data.path;
      renderCodeBox(viewer, data.path, data.content);
    }

    projectFiles.forEach((f) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dist-file-btn';
      btn.innerHTML = `<code>${esc(f.path)}</code><span>${f.sizeBytes} B</span>`;
      btn.addEventListener('click', () => loadFile(f.path, btn).catch((e) => showAlert(e.message, true)));
      li.appendChild(btn);
      listEl.appendChild(li);
    });

    const preferred = projectFiles.find((f) => f.path === 'tests/smoke.spec.js')
      || projectFiles.find((f) => f.path === 'playwright.config.js')
      || projectFiles[0];
    if (preferred) {
      loadFile(preferred.path, listEl.querySelector('.dist-file-btn')).catch(() => {});
    } else {
      viewer.innerHTML = '<p class="sub">No files found in project yet. Click "Auto-Configure Project Now" above to scaffold.</p>';
    }
  }

  function renderSetup() {
    view.innerHTML = `
      <div class="dist-card">
        <h2>Auto-Configure Destination Project (<code>init</code>)</h2>
        <p class="sub">Automatically sets up folders (<code>tests/</code>, <code>pages/</code>, <code>fixtures/</code>, <code>data/</code>, <code>.auth/</code>, <code>reports/</code>), configs, and starter tests without overwriting existing files unless Force is checked.</p>
        <div class="dist-grid-2">
          <div class="dist-field">
            <label for="setup-template">Scaffold Template</label>
            <select id="setup-template">
              <option value="standard" selected>standard (POM + ESLint + Smoke Spec)</option>
              <option value="minimal">minimal (Config + Fixture + Smoke Spec)</option>
            </select>
          </div>
          <div class="dist-field">
            <label for="setup-pkg">Import Package Name</label>
            <input id="setup-pkg" type="text" value="${esc(statusData.frameworkMeta.name)}">
          </div>
        </div>
        <label><input type="checkbox" id="setup-force"> Force overwrite existing files</label>
        <div class="dist-actions-row">
          <button type="button" id="setup-dry-btn">Preview Plan (Dry-Run)</button>
          <button type="button" id="setup-run-btn" class="p">Apply Auto Configuration</button>
        </div>
        <div id="setup-result" style="margin-top:14px;"></div>
      </div>
    `;

    const resultEl = view.querySelector('#setup-result');
    async function executeInit(dryRun) {
      try {
        const res = await apiJson('/api/project/init', {
          method: 'POST',
          body: JSON.stringify({
            template: view.querySelector('#setup-template').value,
            packageName: view.querySelector('#setup-pkg').value.trim(),
            force: view.querySelector('#setup-force').checked,
            dryRun,
          }),
        });
        resultEl.innerHTML = `
          <div class="dist-stat-box">
            <strong>${dryRun ? 'Dry-Run Plan' : 'Configuration Applied'} (${res.files.length} files)</strong>
            <ul style="margin:8px 0 0;padding-left:18px;">
              ${res.files.map((f) => `<li><code>[${esc(f.action)}]</code> ${esc(f.path)}</li>`).join('')}
            </ul>
          </div>
        `;
        if (!dryRun) await refreshStatus();
      } catch (err) {
        showAlert(err.message, true);
      }
    }
    view.querySelector('#setup-dry-btn').addEventListener('click', () => executeInit(true));
    view.querySelector('#setup-run-btn').addEventListener('click', () => executeInit(false));
  }

  function renderDeps() {
    const { doctor, frameworkMeta } = statusData;
    const compat = doctor.compatibility;
    const pkgBlock = JSON.stringify({
      dependencies: {
        [frameworkMeta.name]: 'github:QA-Rajendra/qarp_Playwright_Framework_Guide#pkg',
      },
      devDependencies: {
        '@playwright/test': frameworkMeta.peerDependencies['@playwright/test'],
      },
      scripts: frameworkMeta.scripts,
    }, null, 2);

    view.innerHTML = `
      <div class="dist-card">
        <h2>Dependencies &amp; Compatibility Doctor</h2>
        <p class="sub">Node.js ${esc(compat.nodeVersion)} | Required Node <code>${esc(compat.requiredNode)}</code> | Peer Playwright <code>${esc(compat.requiredPlaywright)}</code></p>
        <div class="dist-stat-box">
          <div>Overall Status: ${statusPill(compat.compatible && compat.issues.length === 0, compat.status.toUpperCase())}</div>
          ${compat.issues.length
            ? `<ul style="margin:8px 0 0;padding-left:18px;">${compat.issues.map((i) => `<li><b>${esc(i.package)}:</b> ${esc(i.message)} — <code>${esc(i.recommendation)}</code></li>`).join('')}</ul>`
            : '<p style="margin:8px 0 0;">Zero dependency conflicts detected in this project.</p>'}
        </div>
        <div id="deps-snippet-holder" style="margin-top:14px;"></div>
      </div>
    `;
    renderCodeBox(view.querySelector('#deps-snippet-holder'), 'package.json snippet', pkgBlock);
  }

  async function renderSyntax() {
    view.innerHTML = '<div class="dist-card"><h2>Running Syntax Check...</h2></div>';
    const report = await apiJson('/api/project/syntax?list=true');
    view.innerHTML = `
      <div class="dist-card">
        <h2>Syntax &amp; Pretest Check</h2>
        <p class="sub">Validates every JS/MJS/CJS file with <code>node --check</code>, local <code>eslint</code>, and <code>playwright test --list</code>.</p>
        <div class="dist-grid-3">
          <div class="dist-stat-box"><small>Result</small>${statusPill(report.ok, report.ok ? 'PASSED' : 'FAILED')}</div>
          <div class="dist-stat-box"><small>Files Checked</small><strong>${report.filesChecked}</strong></div>
          <div class="dist-stat-box"><small>ESLint / Playwright List</small><strong>${report.eslintRan ? 'ESLint Yes' : 'ESLint No'} / ${report.playwrightListRan ? 'PW Yes' : 'PW No'}</strong></div>
        </div>
        ${report.errors.length
          ? `<div class="status-card is-error" style="margin-top:12px;">${report.errors.map((e) => `<div><b>[${esc(e.check)}] ${esc(e.file)}:</b> <pre>${esc(e.message)}</pre></div>`).join('')}</div>`
          : '<p style="margin-top:12px;">All project files passed syntax verification cleanly.</p>'}
        <div id="syntax-watch-cmd" style="margin-top:12px;"></div>
      </div>
    `;
    renderCodeBox(view.querySelector('#syntax-watch-cmd'), 'Watch command', 'npm run qa:syntax:watch');
  }

  function renderFramework() {
    const { frameworkFiles } = statusData;
    view.innerHTML = `
      <div class="dist-grid-2">
        <div class="dist-card">
          <h3>Reusable Package Source (${frameworkFiles.length})</h3>
          <ul class="dist-file-list" id="fw-file-list"></ul>
        </div>
        <div class="dist-card">
          <h3 id="fw-viewer-title">Framework Module Viewer</h3>
          <div id="fw-code-viewer"></div>
        </div>
      </div>
    `;
    const listEl = view.querySelector('#fw-file-list');
    const viewer = view.querySelector('#fw-code-viewer');
    const titleEl = view.querySelector('#fw-viewer-title');

    async function inspect(relPath, btn) {
      listEl.querySelectorAll('.dist-file-btn.on').forEach((b) => b.classList.remove('on'));
      if (btn) btn.classList.add('on');
      const data = await apiJson(`/api/project/file?scope=framework&path=${encodeURIComponent(relPath)}`);
      titleEl.textContent = data.path;
      renderCodeBox(viewer, data.path, data.content);
    }

    frameworkFiles.forEach((f) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dist-file-btn';
      btn.innerHTML = `<code>${esc(f.path)}</code><span>${f.sizeBytes} B</span>`;
      btn.addEventListener('click', () => inspect(f.path, btn).catch((e) => showAlert(e.message, true)));
      li.appendChild(btn);
      listEl.appendChild(li);
    });

    const first = frameworkFiles.find((f) => f.path === 'src/fixtures/baseFixture.js') || frameworkFiles[0];
    if (first) inspect(first.path, listEl.querySelector('.dist-file-btn')).catch(() => {});
  }

  function renderCommands() {
    view.innerHTML = `
      <div class="dist-card">
        <h2>Use This UI &amp; Framework in Any Project via NPX</h2>
        <div id="cmd-install"></div>
        <div id="cmd-ui" style="margin-top:12px;"></div>
        <div id="cmd-one-line" style="margin-top:12px;"></div>
      </div>
    `;
    renderCodeBox(
      view.querySelector('#cmd-install'),
      '1. Install + Auto-Configure',
      'npm install github:QA-Rajendra/qarp_Playwright_Framework_Guide#pkg\nnpm install -D @playwright/test\nnpx qarp-qa init'
    );
    renderCodeBox(
      view.querySelector('#cmd-ui'),
      '2. Launch QARP UI Dashboard inside any project',
      'npx qarp-qa ui\n# or via package.json script:\nnpm run qa:ui'
    );
    renderCodeBox(
      view.querySelector('#cmd-one-line'),
      '3. One-line launch in a brand-new folder (auto-init + open UI)',
      'npx -p github:QA-Rajendra/qarp_Playwright_Framework_Guide#pkg qarp-qa ui --auto-init'
    );
  }

  async function switchPage(pageKey) {
    activePage = pageKey;
    showAlert('');
    tabs.querySelectorAll('button[data-page]').forEach((b) => {
      b.classList.toggle('on', b.dataset.page === pageKey);
    });
    try {
      if (!statusData) await refreshStatus();
      if (pageKey === 'dashboard') renderDashboard();
      else if (pageKey === 'setup') renderSetup();
      else if (pageKey === 'deps') renderDeps();
      else if (pageKey === 'syntax') await renderSyntax();
      else if (pageKey === 'framework') renderFramework();
      else if (pageKey === 'commands') renderCommands();
    } catch (err) {
      showAlert(err.message, true);
    }
  }

  tabs.querySelectorAll('button[data-page]').forEach((btn) => {
    btn.addEventListener('click', () => switchPage(btn.dataset.page));
  });

  switchPage(activePage);
});
