const stepsData = require('../data/stepsData');
const AppError = require('../utils/AppError');

function stripHtml(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildSnippet(text, query) {
  const lower = text.toLowerCase();
  const idx = lower.indexOf(query.toLowerCase());
  if (idx === -1) {
    return text.slice(0, 120);
  }
  const start = Math.max(0, idx - 35);
  const end = Math.min(text.length, idx + query.length + 75);
  const prefix = start > 0 ? '...' : '';
  const suffix = end < text.length ? '...' : '';
  return `${prefix}${text.slice(start, end)}${suffix}`;
}

/**
 * Returns all framework walkthrough steps ordered sequentially.
 */
async function getAllSteps() {
  return [...stepsData].sort((a, b) => a.order - b.order);
}

/**
 * Searches steps and scenes by keyword across titles, commands, and detail explanations.
 * @param {string} rawQuery
 */
async function searchSteps(rawQuery) {
  const query = typeof rawQuery === 'string' ? rawQuery.trim() : '';
  if (!query) {
    throw new AppError('Search query "q" is required', 400);
  }
  if (query.length > 100) {
    throw new AppError('Search query must be 100 characters or fewer', 400);
  }

  const needle = query.toLowerCase();
  const results = [];
  const orderedSteps = await getAllSteps();

  for (const step of orderedSteps) {
    for (let sceneIndex = 0; sceneIndex < step.scenes.length; sceneIndex += 1) {
      const scene = step.scenes[sceneIndex];
      const detailText = stripHtml((step.details || [])[sceneIndex] || '');
      const linesText = (scene.lines || []).map((line) => line.text).join(' ');
      const searchable = [
        step.title,
        step.subtitle,
        scene.title,
        scene.marathiSubtitle,
        scene.description,
        linesText,
        detailText,
      ]
        .filter(Boolean)
        .join(' ');

      if (searchable.toLowerCase().includes(needle)) {
        results.push({
          stepId: step.id,
          order: step.order,
          tab: step.tab,
          stepTitle: step.title,
          sceneIndex,
          sceneTitle: scene.title,
          snippet: buildSnippet(detailText || scene.description || step.title, query),
        });
      }
    }
  }

  return results;
}

/**
 * Returns a single step by its step ID (e.g. "step-1").
 * @param {string} stepId
 */
async function getStepById(stepId) {
  const normalizedId = typeof stepId === 'string' ? stepId.trim() : '';
  if (!normalizedId || !/^[a-z0-9-]+$/i.test(normalizedId)) {
    throw new AppError('Invalid step ID format', 400);
  }

  const step = stepsData.find((item) => item.id === normalizedId);
  if (!step) {
    throw new AppError(`Step "${normalizedId}" not found`, 404);
  }

  return step;
}

module.exports = {
  getAllSteps,
  searchSteps,
  getStepById,
};
