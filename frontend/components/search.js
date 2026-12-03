import { searchSteps } from '../js/api.js';

/**
 * Initializes debounced topic search backed by GET /api/steps/search?q=...
 */
export function initSearch(elements, onSelectResult) {
  const { input, clearButton, resultsPanel } = elements;
  let debounceTimer = null;
  let requestCounter = 0;

  function hideResults() {
    resultsPanel.classList.add('is-hidden');
    resultsPanel.innerHTML = '';
  }

  function showMessage(message, isError = false) {
    resultsPanel.classList.remove('is-hidden');
    resultsPanel.innerHTML = '';
    const p = document.createElement('p');
    p.className = isError ? 'search-msg is-error' : 'search-msg';
    p.textContent = message;
    resultsPanel.appendChild(p);
  }

  function renderResults(matches, query) {
    if (!matches.length) {
      showMessage(`No topics found matching "${query}".`);
      return;
    }

    resultsPanel.classList.remove('is-hidden');
    resultsPanel.innerHTML = '';

    matches.slice(0, 10).forEach((match) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'search-item';

      const title = document.createElement('strong');
      title.textContent = `${match.tab} · ${match.sceneTitle}`;

      const snippet = document.createElement('span');
      snippet.textContent = match.snippet;

      btn.appendChild(title);
      btn.appendChild(snippet);

      btn.addEventListener('click', () => {
        hideResults();
        onSelectResult(match);
      });

      resultsPanel.appendChild(btn);
    });
  }

  async function executeSearch(rawValue) {
    const query = rawValue.trim();
    clearButton.classList.toggle('is-hidden', query.length === 0);

    if (!query) {
      hideResults();
      return;
    }

    const activeRequest = ++requestCounter;
    showMessage('Searching framework guide...');

    try {
      const matches = await searchSteps(query);
      if (activeRequest !== requestCounter) {
        return;
      }
      renderResults(matches, query);
    } catch (error) {
      if (activeRequest !== requestCounter) {
        return;
      }
      showMessage(error && error.message ? error.message : 'Search failed.', true);
    }
  }

  input.addEventListener('input', () => {
    window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => {
      executeSearch(input.value);
    }, 200);
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      hideResults();
      input.blur();
    } else if (event.key === 'Enter') {
      window.clearTimeout(debounceTimer);
      executeSearch(input.value);
    }
  });

  clearButton.addEventListener('click', () => {
    input.value = '';
    clearButton.classList.add('is-hidden');
    hideResults();
    input.focus();
  });

  document.addEventListener('click', (event) => {
    if (!event.target.closest('.search-wrap')) {
      hideResults();
    }
  });
}
