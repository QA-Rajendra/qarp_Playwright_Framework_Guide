import { enhanceCodeBlocks, copyText } from '../details.js';

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatTimestamp(isoString) {
  if (!isoString) return '-';
  const dt = new Date(isoString);
  return Number.isNaN(dt.getTime()) ? String(isoString) : dt.toLocaleString();
}

export function renderCodeBlock(container, codeText, labelPrefix = '') {
  container.innerHTML = '';
  const holder = document.createElement('div');
  holder.className = 'dist-code-holder';
  const pre = document.createElement('pre');
  const code = document.createElement('code');
  const fullText = labelPrefix && !codeText.trimStart().startsWith('//') && !codeText.trimStart().startsWith('{')
    ? `${labelPrefix}\n${codeText}`
    : codeText;
  code.textContent = fullText;
  pre.appendChild(code);
  holder.appendChild(pre);
  container.appendChild(holder);
  enhanceCodeBlocks(holder);
}

export function renderStatusBadge(status) {
  const map = {
    compatible: { cls: 'ok', label: 'COMPATIBLE' },
    installed: { cls: 'ok', label: 'INSTALLED' },
    exported: { cls: 'ok', label: 'EXPORTED' },
    updated: { cls: 'ok', label: 'UPDATED' },
    warning: { cls: 'warn', label: 'WARNING' },
    conflict: { cls: 'err', label: 'CONFLICT' },
  };
  const entry = map[status] || { cls: '', label: String(status || 'INFO').toUpperCase() };
  return `<span class="dist-pill ${entry.cls}">${escapeHtml(entry.label)}</span>`;
}

export { copyText };
