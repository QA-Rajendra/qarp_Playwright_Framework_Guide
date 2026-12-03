import { requestApiJson } from './api.js';

export function fetchOverview() {
  return requestApiJson('/api/distribution/overview', 'Failed to load framework overview.');
}

export function fetchPackageFile(filePath) {
  const encoded = encodeURIComponent(filePath);
  return requestApiJson(`/api/distribution/file?path=${encoded}`, 'Failed to load package file.');
}

export function fetchDependencies() {
  return requestApiJson('/api/distribution/dependencies', 'Failed to load NPM dependencies.');
}

export function runCompatibilityCheck(payload) {
  return requestApiJson('/api/distribution/compatibility', 'Compatibility analysis failed.', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchInstallCommands(options) {
  return requestApiJson('/api/distribution/commands', 'Failed to generate installation commands.', {
    method: 'POST',
    body: JSON.stringify(options),
  });
}

export function exportFrameworkTarball(options) {
  return requestApiJson('/api/distribution/export', 'Failed to export NPM package tarball.', {
    method: 'POST',
    body: JSON.stringify(options),
  });
}

export function initializeProjectScaffold(options) {
  return requestApiJson('/api/distribution/init', 'Failed to initialize destination project.', {
    method: 'POST',
    body: JSON.stringify(options),
  });
}

export function fetchVersions() {
  return requestApiJson('/api/distribution/versions', 'Failed to load version metadata.');
}

export function bumpVersion(releaseType, notes) {
  return requestApiJson('/api/distribution/versions/bump', 'Failed to bump framework version.', {
    method: 'POST',
    body: JSON.stringify({ releaseType, notes }),
  });
}

export function fetchHistory(query = '', status = 'all') {
  const params = new URLSearchParams({ q: query, status });
  return requestApiJson(`/api/distribution/history?${params.toString()}`, 'Failed to load installation history.');
}

export function recordHistory(payload) {
  return requestApiJson('/api/distribution/history', 'Failed to save installation record.', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function removeHistoryRecord(id) {
  return requestApiJson(`/api/distribution/history/${encodeURIComponent(id)}`, 'Failed to remove installation record.', {
    method: 'DELETE',
  });
}
