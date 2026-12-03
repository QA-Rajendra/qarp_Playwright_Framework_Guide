import { bumpToken } from '../js/state.js';
import { renderDetails } from './details.js';
import { renderNotes } from './notes.js';
import { updateActiveTab } from './tabs.js';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Creates the interactive walkthrough player controller bound to DOM elements.
 */
export function createPlayer(elements, state, options = {}) {
  const { onStepChange = null } = options;
  function getTreeIcon(label) {
    const clean = String(label || '').trim();
    const badge = document.createElement('span');
    badge.setAttribute('aria-hidden', 'true');

    if (clean.endsWith('/')) {
      badge.className = 'tree-ico ico-dir';
      badge.textContent = '▾';
    } else if (/\.m?js\b/i.test(clean)) {
      badge.className = 'tree-ico ico-js';
      badge.textContent = 'JS';
    } else if (/\.json\b/i.test(clean)) {
      badge.className = 'tree-ico ico-json';
      badge.textContent = '{}';
    } else if (/\.mp3\b/i.test(clean)) {
      badge.className = 'tree-ico ico-audio';
      badge.textContent = '♪';
    } else if (/^\.|yml|yaml|gitignore|env/i.test(clean)) {
      badge.className = 'tree-ico ico-cfg';
      badge.textContent = '⚙';
    } else {
      badge.className = 'tree-ico ico-txt';
      badge.textContent = '≡';
    }

    return badge;
  }

  function renderTree(treeEntries) {
    elements.tree.innerHTML = '';

    (treeEntries || []).forEach((entry) => {
      const li = document.createElement('li');
      li.style.setProperty('--d', String(entry.depth));
      li.dataset.s = String(entry.step);

      const iconSpan = getTreeIcon(entry.label);

      const labelSpan = document.createElement('span');
      labelSpan.className = 'tree-label';
      labelSpan.textContent = entry.label;

      const noteSmall = document.createElement('small');
      noteSmall.textContent = entry.note || '';

      li.appendChild(iconSpan);
      li.appendChild(labelSpan);
      li.appendChild(noteSmall);
      elements.tree.appendChild(li);
    });
  }

  function renderProgress(scenes) {
    elements.prog.innerHTML = '';
    elements.scenePills.innerHTML = '';

    (scenes || []).forEach((scene, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.title = scene.title;
      button.setAttribute('aria-label', `Go to scene ${index + 1}: ${scene.title}`);
      button.innerHTML = '<span></span>';
      button.addEventListener('click', () => {
        state.playing = true;
        elements.play.textContent = 'Pause';
        runScene(index);
      });
      elements.prog.appendChild(button);

      const pill = document.createElement('button');
      pill.type = 'button';
      pill.textContent = scene.title;
      pill.addEventListener('click', () => {
        state.playing = false;
        elements.play.textContent = 'Play';
        runScene(index);
      });
      elements.scenePills.appendChild(pill);
    });
  }

  function showScene(sceneIndex) {
    const step = state.steps[state.stepIndex];
    if (!step || !step.scenes || step.scenes.length === 0) {
      return;
    }

    const safeIndex = Math.max(0, Math.min(sceneIndex, step.scenes.length - 1));
    const scene = step.scenes[safeIndex];

    elements.sceneTitle.textContent = scene.title;
    elements.sceneMarathi.textContent = scene.marathiSubtitle || '';
    elements.sceneDesc.textContent = scene.description;
    elements.counter.textContent = `Step ${state.stepIndex + 1} · ${safeIndex + 1} / ${step.scenes.length}`;

    renderDetails(elements.details, (step.details || [])[safeIndex] || '');

    Array.from(elements.prog.children).forEach((button, idx) => {
      button.classList.toggle('done', idx <= safeIndex);
    });

    Array.from(elements.scenePills.children).forEach((pill, idx) => {
      const isCurrent = idx === safeIndex;
      pill.classList.toggle('on', isCurrent);
      pill.setAttribute('aria-current', isCurrent ? 'true' : 'false');
    });

    Array.from(elements.tree.children).forEach((li) => {
      const threshold = Number(li.dataset.s);
      const isVisible = threshold <= scene.treeStep && (threshold > 0 || scene.treeStep >= 1);
      li.classList.toggle('on', isVisible);
      li.classList.toggle('new', isVisible && threshold === scene.treeStep);
    });
  }

  async function runScene(sceneIndex) {
    const step = state.steps[state.stepIndex];
    if (!step || !step.scenes || step.scenes.length === 0) {
      return;
    }

    const token = bumpToken(state);
    state.sceneIndex = sceneIndex;
    showScene(sceneIndex);
    elements.out.innerHTML = '';

    const scene = step.scenes[sceneIndex];
    const lines = scene.lines || [];

    for (let lineIdx = 0; lineIdx < lines.length; lineIdx += 1) {
      if (token !== state.token) {
        return;
      }

      const line = lines[lineIdx];
      const row = document.createElement('div');
      row.className = `l ${line.type}`;
      elements.out.appendChild(row);

      if (line.type === 'c') {
        row.textContent = '$ ';
        row.classList.add('cur');

        for (let charIdx = 0; charIdx < line.text.length; charIdx += 1) {
          if (token !== state.token) {
            return;
          }
          row.firstChild.nodeValue += line.text[charIdx];
          await sleep(18);
        }

        row.classList.remove('cur');
        await sleep(450);
      } else {
        row.textContent = line.text;
        await sleep(380);
      }

      elements.term.scrollTop = elements.term.scrollHeight;
    }

    if (token !== state.token) {
      return;
    }

    await sleep(1800);

    if (token !== state.token || !state.playing) {
      return;
    }

    if (sceneIndex < step.scenes.length - 1) {
      runScene(sceneIndex + 1);
    } else if (state.stepIndex < state.steps.length - 1) {
      loadStep(state.stepIndex + 1, 0, true);
    } else {
      state.playing = false;
      elements.play.textContent = 'Replay';
    }
  }

  function loadStep(stepIndex, sceneIndex = 0, autoPlay = false) {
    if (!state.steps.length) {
      return;
    }

    bumpToken(state);
    state.stepIndex = stepIndex;
    const step = state.steps[stepIndex];

    updateActiveTab(elements.tabs, stepIndex);
    elements.heading.textContent = step.title;
    elements.subtitle.textContent = step.subtitle || '';
    document.title = `${step.title} · QARP`;

    renderNotes(elements.notes, step.notes);
    renderTree(step.tree);
    renderProgress(step.scenes);

    if (typeof onStepChange === 'function') {
      onStepChange(step);
    }

    try {
      window.history.replaceState(null, '', `#${step.id}`);
    } catch {
      // Ignore history restrictions if opened in restricted context.
    }

    if (autoPlay) {
      state.playing = true;
      elements.play.textContent = 'Pause';
      runScene(sceneIndex);
    } else {
      state.playing = false;
      elements.play.textContent = 'Play';
      state.sceneIndex = sceneIndex;
      elements.out.innerHTML = '';
      showScene(sceneIndex);
    }
  }

  function bindControls() {
    elements.play.addEventListener('click', () => {
      if (state.playing) {
        state.playing = false;
        bumpToken(state);
        elements.play.textContent = 'Play';
        return;
      }

      if (elements.play.textContent === 'Replay') {
        loadStep(0, 0, true);
        return;
      }

      state.playing = true;
      elements.play.textContent = 'Pause';
      runScene(state.sceneIndex);
    });

    elements.next.addEventListener('click', () => {
      const step = state.steps[state.stepIndex];
      if (!step) {
        return;
      }

      state.playing = true;
      elements.play.textContent = 'Pause';

      if (state.sceneIndex < step.scenes.length - 1) {
        runScene(state.sceneIndex + 1);
      } else if (state.stepIndex < state.steps.length - 1) {
        loadStep(state.stepIndex + 1, 0, true);
      } else {
        state.playing = false;
        elements.play.textContent = 'Replay';
      }
    });

    elements.prev.addEventListener('click', () => {
      if (state.sceneIndex > 0) {
        state.playing = true;
        elements.play.textContent = 'Pause';
        runScene(state.sceneIndex - 1);
      } else if (state.stepIndex > 0) {
        const previousStep = state.steps[state.stepIndex - 1];
        const lastSceneIndex = Math.max(0, previousStep.scenes.length - 1);
        loadStep(state.stepIndex - 1, lastSceneIndex, true);
      }
    });
  }

  return {
    loadStep,
    bindControls,
  };
}
