export async function requestApiJson(url, fallbackMessage, options = {}) {
  let response;

  try {
    response = await fetch(url, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new Error('Unable to reach the server. Check that the backend is running and try again.');
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error('Received an invalid response from the server.');
  }

  if (!response.ok || !payload || !payload.success) {
    const message = payload && payload.message ? payload.message : fallbackMessage;
    throw new Error(message);
  }

  return payload.data;
}

async function requestJson(url, fallbackMessage) {
  const data = await requestApiJson(url, fallbackMessage);
  return Array.isArray(data) ? data : [];
}

/**
 * Fetches all Playwright framework walkthrough steps from the backend API.
 * @returns {Promise<Array>}
 */
export function fetchSteps() {
  return requestJson('/api/steps', 'Failed to load framework steps.');
}

/**
 * Searches steps and scenes via the backend search API.
 * @param {string} query
 * @returns {Promise<Array>}
 */
export function searchSteps(query) {
  const encoded = encodeURIComponent(String(query || '').trim());
  return requestJson(`/api/steps/search?q=${encoded}`, 'Search failed.');
}
