import { fetchSteps } from './api.js';
import { createState } from './state.js';
import { initTheme } from './theme.js';
import { loadCompletedSteps, toggleStepCompleted } from './progress.js';
import { renderTabs, updateCompletedTabs } from '../components/tabs.js';
import { createPlayer } from '../components/player.js';
import { initSearch } from '../components/search.js';
import { createAudioBar } from '../components/audioBar.js';

function getDomElements() {
  return {
    tabs: document.getElementById('tabs'),
    statusBanner: document.getElementById('status-banner'),
    appContent: document.getElementById('app-content'),
    heading: document.getElementById('h1'),
    subtitle: document.getElementById('sub'),
    sceneTitle: document.getElementById('t'),
    sceneMarathi: document.getElementById('m'),
    sceneDesc: document.getElementById('d'),
    term: document.getElementById('term'),
    out: document.getElementById('out'),
    tree: document.getElementById('tree'),
    prev: document.getElementById('prev'),
    play: document.getElementById('play'),
    next: document.getElementById('next'),
    prog: document.getElementById('prog'),
    counter: document.getElementById('n'),
    scenePills: document.getElementById('scene-pills'),
    details: document.getElementById('det'),
    notes: document.getElementById('notes'),
    searchInput: document.getElementById('search-input'),
    searchClear: document.getElementById('search-clear'),
    searchResults: document.getElementById('search-results'),
    progressSummary: document.getElementById('progress-summary'),
    progressBarFill: document.getElementById('progress-bar-fill'),
    themeToggle: document.getElementById('theme-toggle'),
    markDone: document.getElementById('mark-done'),
    voiceToggle: document.getElementById('voice-toggle'),
    musicToggle: document.getElementById('music-toggle'),
    musicVolume: document.getElementById('music-volume'),
    audioStatus: document.getElementById('audio-status'),
    downloadVoice: document.getElementById('download-voice'),
  };
}

function showStatus(elements, message, options = {}) {
  const { isError = false, onRetry = null } = options;
  elements.appContent.classList.add('is-hidden');
  elements.statusBanner.classList.remove('is-hidden');
  elements.statusBanner.classList.toggle('is-error', isError);
  elements.statusBanner.innerHTML = '';

  const text = document.createElement('p');
  text.textContent = message;
  elements.statusBanner.appendChild(text);

  if (typeof onRetry === 'function') {
    const retryButton = document.createElement('button');
    retryButton.type = 'button';
    retryButton.className = 'p';
    retryButton.textContent = 'Retry';
    retryButton.addEventListener('click', onRetry);
    elements.statusBanner.appendChild(retryButton);
  }
}

function showAppContent(elements) {
  elements.statusBanner.classList.add('is-hidden');
  elements.appContent.classList.remove('is-hidden');
}

function resolveStepIndexFromHash(steps) {
  const hashId = window.location.hash.slice(1);
  if (!hashId) {
    return 0;
  }

  const index = steps.findIndex((step) => step.id === hashId);
  return index >= 0 ? index : 0;
}

async function initApp() {
  const elements = getDomElements();
  const state = createState();
  const completedSteps = loadCompletedSteps();
  let controlsBound = false;

  initTheme(elements.themeToggle);

  function refreshProgressUi() {
    const total = state.steps.length;
    const doneCount = state.steps.filter((s) => completedSteps.has(s.id)).length;
    elements.progressSummary.textContent = `${doneCount} / ${total} done`;
    const percent = total > 0 ? Math.round((doneCount / total) * 100) : 0;
    elements.progressBarFill.style.width = `${percent}%`;
    updateCompletedTabs(elements.tabs, completedSteps);

    const activeStep = state.steps[state.stepIndex];
    if (activeStep) {
      const isDone = completedSteps.has(activeStep.id);
      elements.markDone.classList.toggle('is-done', isDone);
      elements.markDone.textContent = isDone ? 'Completed ✓' : 'Mark Complete';
      elements.markDone.setAttribute('aria-pressed', String(isDone));
    }
  }

  const audioBar = createAudioBar(elements);

  const player = createPlayer(elements, state, {
    onStepChange: (step) => {
      refreshProgressUi();
      audioBar.setStep(step);
    },
  });

  initSearch(
    {
      input: elements.searchInput,
      clearButton: elements.searchClear,
      resultsPanel: elements.searchResults,
    },
    (match) => {
      const targetIndex = state.steps.findIndex((step) => step.id === match.stepId);
      if (targetIndex >= 0) {
        player.loadStep(targetIndex, match.sceneIndex || 0, false);
      }
    }
  );

  async function loadWalkthrough() {
    showStatus(elements, 'Loading Playwright framework walkthrough...');

    try {
      const steps = await fetchSteps();

      if (!steps.length) {
        showStatus(elements, 'No walkthrough steps are currently available.');
        return;
      }

      state.steps = steps;
      renderTabs(elements.tabs, state.steps, (selectedIndex) => {
        player.loadStep(selectedIndex, 0, false);
      });

      if (!controlsBound) {
        player.bindControls();

        elements.markDone.addEventListener('click', () => {
          const activeStep = state.steps[state.stepIndex];
          if (!activeStep) {
            return;
          }
          toggleStepCompleted(completedSteps, activeStep.id);
          refreshProgressUi();
        });

        window.addEventListener('hashchange', () => {
          const targetIndex = resolveStepIndexFromHash(state.steps);
          player.loadStep(targetIndex, 0, false);
        });

        document.addEventListener('keydown', (event) => {
          const tag = event.target && event.target.tagName;
          if (tag === 'INPUT' || tag === 'TEXTAREA') {
            return;
          }
          if (event.key === 'ArrowRight') {
            elements.next.click();
          } else if (event.key === 'ArrowLeft') {
            elements.prev.click();
          }
        });

        controlsBound = true;
      }

      showAppContent(elements);
      player.loadStep(resolveStepIndexFromHash(state.steps), 0, false);
      refreshProgressUi();
    } catch (error) {
      showStatus(
        elements,
        error && error.message ? error.message : 'Unable to load walkthrough data.',
        { isError: true, onRetry: loadWalkthrough }
      );
    }
  }

  await loadWalkthrough();
}

document.addEventListener('DOMContentLoaded', initApp);
