const STORAGE_KEY = 'qa_theme';

function getEffectiveTheme() {
  const explicit = document.documentElement.getAttribute('data-theme');
  if (explicit === 'light' || explicit === 'dark') {
    return explicit;
  }
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function applyTheme(theme, button) {
  document.documentElement.setAttribute('data-theme', theme);
  if (button) {
    button.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
    button.setAttribute('aria-pressed', String(theme === 'dark'));
  }
}

/**
 * Initializes the light/dark theme toggle button with localStorage persistence.
 * @param {HTMLButtonElement} button
 */
export function initTheme(button) {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      applyTheme(saved, button);
    } else if (button) {
      const current = getEffectiveTheme();
      button.textContent = current === 'dark' ? 'Light mode' : 'Dark mode';
      button.setAttribute('aria-pressed', String(current === 'dark'));
    }
  } catch {
    // Ignore storage errors in restricted environments.
  }

  if (!button) {
    return;
  }

  button.addEventListener('click', () => {
    const next = getEffectiveTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next, button);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors.
    }
  });
}
