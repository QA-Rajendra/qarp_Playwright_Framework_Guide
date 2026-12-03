/**
 * Renders the top navigation tabs for each framework step.
 * @param {HTMLElement} container
 * @param {Array} steps
 * @param {(index: number) => void} onSelect
 */
export function renderTabs(container, steps, onSelect) {
  container.innerHTML = '';

  steps.forEach((step, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.stepId = step.id;

    const labelSpan = document.createElement('span');
    labelSpan.textContent = step.tab;

    const checkSpan = document.createElement('span');
    checkSpan.className = 'tab-check';
    checkSpan.textContent = '✓';
    checkSpan.setAttribute('aria-hidden', 'true');

    button.appendChild(labelSpan);
    button.appendChild(checkSpan);
    button.addEventListener('click', () => onSelect(index));
    container.appendChild(button);
  });
}

/**
 * Updates active styling and accessibility attributes on step tabs.
 * @param {HTMLElement} container
 * @param {number} activeIndex
 */
export function updateActiveTab(container, activeIndex) {
  Array.from(container.children).forEach((button, index) => {
    const isCurrent = index === activeIndex;
    button.classList.toggle('on', isCurrent);
    button.setAttribute('aria-current', isCurrent ? 'step' : 'false');
  });
}

/**
 * Highlights completed step tabs with a checkmark badge.
 * @param {HTMLElement} container
 * @param {Set<string>} completedSet
 */
export function updateCompletedTabs(container, completedSet) {
  Array.from(container.children).forEach((button) => {
    const isDone = completedSet.has(button.dataset.stepId);
    button.classList.toggle('done-tab', isDone);
  });
}
