const STORAGE_KEY = 'qa_completed_steps';

/**
 * Loads completed step IDs from localStorage.
 * @returns {Set<string>}
 */
export function loadCompletedSteps() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

/**
 * Persists completed step IDs to localStorage.
 * @param {Set<string>} completedSet
 */
function saveCompletedSteps(completedSet) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...completedSet]));
  } catch {
    // Ignore storage errors.
  }
}

/**
 * Toggles completion state for a step ID and returns the updated boolean.
 * @param {Set<string>} completedSet
 * @param {string} stepId
 * @returns {boolean}
 */
export function toggleStepCompleted(completedSet, stepId) {
  if (!stepId) {
    return false;
  }

  if (completedSet.has(stepId)) {
    completedSet.delete(stepId);
  } else {
    completedSet.add(stepId);
  }

  saveCompletedSteps(completedSet);
  return completedSet.has(stepId);
}
