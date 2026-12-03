import { renderOverviewPage } from './overviewPage.js';
import { renderExportPage } from './exportPage.js';
import { renderDependenciesPage } from './dependenciesPage.js';
import { renderInstallPage } from './installPage.js';
import { renderVersionPage } from './versionPage.js';
import { renderHistoryPage } from './historyPage.js';

const PAGE_RENDERERS = {
  overview: renderOverviewPage,
  export: renderExportPage,
  dependencies: renderDependenciesPage,
  install: renderInstallPage,
  version: renderVersionPage,
  history: renderHistoryPage,
};

export function createDistributionHub(elements) {
  let activePage = 'overview';
  let packageName = '@qarp/playwright-qa-framework';
  let isBound = false;

  function showError(message) {
    elements.distStatus.classList.remove('is-hidden');
    elements.distStatus.classList.add('is-error');
    elements.distStatus.textContent = message;
  }

  function clearError() {
    elements.distStatus.classList.add('is-hidden');
    elements.distStatus.classList.remove('is-error');
    elements.distStatus.textContent = '';
  }

  function setVersionBadge(version) {
    elements.distVersionBadge.textContent = `v${version}`;
  }

  function updateMenuHighlight(pageKey) {
    Array.from(elements.distMenu.querySelectorAll('button[data-dist-page]')).forEach((btn) => {
      const active = btn.dataset.distPage === pageKey;
      btn.classList.toggle('on', active);
      btn.setAttribute('aria-current', active ? 'page' : 'false');
    });
  }

  async function renderPage(pageKey = activePage) {
    const targetPage = PAGE_RENDERERS[pageKey] ? pageKey : 'overview';
    activePage = targetPage;
    clearError();
    updateMenuHighlight(targetPage);

    elements.distActivePkg.textContent = packageName;
    elements.distView.innerHTML = '<div class="status-card"><p>Loading distribution view...</p></div>';

    try {
      await PAGE_RENDERERS[targetPage](elements.distView, {
        packageName,
        showError,
        setVersionBadge,
        refresh: () => renderPage(activePage),
      });
    } catch (error) {
      elements.distView.innerHTML = '';
      showError(error && error.message ? error.message : 'Unable to load Framework Distribution view.');
    }
  }

  function bindOnce() {
    if (isBound) return;
    isBound = true;

    elements.distMenu.querySelectorAll('button[data-dist-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const page = btn.dataset.distPage;
        window.history.replaceState(null, '', `#distribution/${page}`);
        renderPage(page);
      });
    });

    elements.distApplyPkg.addEventListener('click', () => {
      const nextName = elements.distPkgInput.value.trim();
      if (!/^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/i.test(nextName)) {
        showError('Invalid NPM package name. Use "@scope/package-name" or "package-name".');
        return;
      }
      packageName = nextName;
      renderPage(activePage);
    });
  }

  return {
    open(pageKey = activePage) {
      bindOnce();
      return renderPage(pageKey);
    },
  };
}
