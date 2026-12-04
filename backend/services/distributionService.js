const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');
const { promisify } = require('util');
const AppError = require('../utils/AppError');

const execFileAsync = promisify(execFile);

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const PACKAGE_ROOT = path.join(REPO_ROOT, 'packages', 'playwright-qa-framework');
const STATE_FILE = path.resolve(__dirname, '..', 'data', 'distributionState.json');
const EXPORTS_DIR = path.resolve(__dirname, '..', 'exports');
const SANDBOX_PROJECTS_DIR = path.join(EXPORTS_DIR, 'projects');

const cliTools = require(path.join(PACKAGE_ROOT, 'bin', 'cli.js'));

const ROLE_DESCRIPTIONS = {
  'package.json': 'NPM package manifest, exports map, CLI bin entry, engines & peerDependencies',
  'bin/cli.js': 'NPX CLI (`init`, `ui`, `syntax`, `doctor`, `deps`) for automated setup & UI',
  'src/index.js': 'Top-level framework barrel re-exporting all reusable modules',
  'src/ui/server.js': 'Portable zero-dependency HTTP server launching QARP UI inside any project',
  'src/ui/public/index.html': 'Portable QARP Project Dashboard UI markup',
  'src/ui/public/styles.css': 'Portable VS Code Dark+/Light design system CSS',
  'src/ui/public/app.js': 'Portable interactive Dashboard, Setup, Doctor & Syntax UI controller',
  'src/config/env.js': 'Portable `.env` & runtime config loader resolved against project cwd',
  'src/fixtures/baseFixture.js': 'Composable `createBaseFixtures` + cached `.auth/session.json` + logger',
  'src/pages/BasePage.js': 'Parent Page Object wrapping smart clicks, fills, and navigation waits',
  'src/pages/LoginPage.js': 'Configurable login screen + collapsed sidebar auto-expander',
  'src/pages/index.js': 'Pages subpath barrel export',
  'src/reporter/CustomHTMLReporter.js': 'Custom HTML report generator with screenshot, video, & trace capture',
  'src/teardown/globalTeardown.js': 'Global teardown hook pruning old reports & running cleanup handlers',
  'src/utils/CleanupManager.js': 'Pluggable cleanup registry + stale report retention manager',
  'src/utils/Logger.js': 'Dual color console & file (`execution.log` / `error.log`) logger',
  'src/utils/VerificationUtils.js': 'Soft/hard assertion wrappers with consistent framework logging',
  'src/utils/WaitUtils.js': 'Smart visibility waits, FAST_MODE throttling, sequential OTP typer',
  'src/utils/authNavigation.js': 'Session age validator & authenticated navigation helper',
  'src/utils/dataGenerator.js': 'Faker/crypto unique user & admission test data factory',
  'src/utils/dateSelect.js': 'React DayPicker weekday-tolerant calendar date locator helper',
  'src/utils/networkInterceptor.js': 'Optional fetch/XHR telemetry & 5xx error assertion helper',
  'src/utils/tagUtils.js': 'Standard suite filter tags (@bvt, @smoke, @sanity, @regression, @e2e)',
  'src/utils/testUtils.js': 'Viewport presets, layout detection, screenshots, WAIT_ON_FAILURE debug helper',
  'src/utils/index.js': 'Utilities subpath barrel export',
  'templates/.env.example': 'Consumer `.env` credential & runtime flags template',
  'templates/gitignore.template': 'Protects `.env`, `.auth/`, `reports/`, and `node_modules/`',
  'templates/playwright.config.js': 'Pre-wired Playwright config consuming package reporter & teardown',
  'templates/eslint.config.mjs': 'Flat ESLint quality guard configuration for consumer tests',
  'templates/fixtures/projectFixture.js': 'Thin consumer fixture layer composing core fixtures with local POMs',
  'templates/pages/DashboardPage.js': 'Project-specific Page Object extending `@qarp/.../pages` BasePage',
  'templates/data/sampleData.js': 'Project-specific test data strictly separated from core utilities',
  'templates/tests/smoke.spec.js': 'Starter smoke spec consuming project fixture, data, and package utils',
};

function readState() {
  try {
    const raw = fs.readFileSync(STATE_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      releases: Array.isArray(parsed.releases) ? parsed.releases : [],
      installations: Array.isArray(parsed.installations) ? parsed.installations : [],
    };
  } catch {
    return { releases: [], installations: [] };
  }
}

function writeState(state) {
  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2) + '\n', 'utf8');
}

function collectFilesRecursive(dirPath, rootBase) {
  const results = [];
  if (!fs.existsSync(dirPath)) return results;
  const entries = fs.readdirSync(dirPath, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const entry of entries) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFilesRecursive(full, rootBase));
    } else {
      const rel = path.relative(rootBase, full).replace(/\\/g, '/');
      const stat = fs.statSync(full);
      results.push({
        path: rel,
        sizeBytes: stat.size,
        layer: rel.startsWith('templates/') ? 'project-template' : 'reusable-core',
        role: ROLE_DESCRIPTIONS[rel] || 'Framework support module',
      });
    }
  }
  return results;
}

function sanitizePackageName(rawName, fallbackName) {
  const trimmed = typeof rawName === 'string' ? rawName.trim() : '';
  if (!trimmed) return fallbackName;
  if (!/^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/i.test(trimmed)) {
    throw new AppError('Invalid npm package name format. Use "@scope/package-name" or "package-name".', 400);
  }
  return trimmed;
}

function resolveNpmRunner() {
  const bundledNpmCli = path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js');
  if (fs.existsSync(bundledNpmCli)) {
    return { command: process.execPath, prefixArgs: [bundledNpmCli] };
  }
  return { command: process.platform === 'win32' ? 'npm.cmd' : 'npm', prefixArgs: [] };
}

function copyDirSync(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function listAvailableExports() {
  if (!fs.existsSync(EXPORTS_DIR)) return [];
  return fs
    .readdirSync(EXPORTS_DIR)
    .filter((name) => name.endsWith('.tgz'))
    .map((name) => {
      const stat = fs.statSync(path.join(EXPORTS_DIR, name));
      return {
        filename: name,
        sizeBytes: stat.size,
        createdAt: stat.mtime.toISOString(),
        downloadUrl: `/api/distribution/download/${encodeURIComponent(name)}`,
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function getOverview() {
  const meta = cliTools.getPackageMeta();
  const allFiles = collectFilesRecursive(PACKAGE_ROOT, PACKAGE_ROOT);
  const coreFiles = allFiles.filter((f) => f.layer === 'reusable-core');
  const templateFiles = allFiles.filter((f) => f.layer === 'project-template');

  return {
    packageMeta: {
      name: meta.name,
      version: meta.version,
      description: meta.description,
      license: meta.license,
      main: meta.main,
      bin: meta.bin,
      exports: meta.exports,
      engines: meta.engines,
    },
    separationSummary: {
      coreModulesCount: coreFiles.length,
      templateFilesCount: templateFiles.length,
      coreLayer: 'Portable fixtures, Page Object base classes, utilities, logger, config loader, HTML reporter, and global teardown.',
      projectLayer: 'Consumer test specs, test data modules, project POM extensions, `.env`, and Playwright config.',
    },
    coreFiles,
    templateFiles,
    existingExports: listAvailableExports(),
  };
}

function getPackageFileContent(rawRelPath) {
  const relPath = typeof rawRelPath === 'string' ? rawRelPath.trim() : '';
  if (!relPath || relPath.includes('\0')) {
    throw new AppError('Valid relative package file path is required.', 400);
  }

  const resolved = path.resolve(PACKAGE_ROOT, relPath);
  const relativeCheck = path.relative(PACKAGE_ROOT, resolved);
  if (relativeCheck.startsWith('..') || path.isAbsolute(relativeCheck)) {
    throw new AppError('Access outside package directory is not permitted.', 403);
  }
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    throw new AppError(`Framework file "${relPath}" not found.`, 404);
  }

  return {
    path: relativeCheck.replace(/\\/g, '/'),
    content: fs.readFileSync(resolved, 'utf8'),
    sizeBytes: fs.statSync(resolved).size,
  };
}

function getDependenciesReport() {
  const meta = cliTools.getPackageMeta();
  const sampleTargetPkg = {
    name: 'consumer-e2e-suite',
    version: '1.0.0',
    dependencies: {
      [meta.name]: `^${meta.version}`,
    },
    devDependencies: {
      '@playwright/test': meta.peerDependencies['@playwright/test'],
    },
  };

  return {
    packageName: meta.name,
    version: meta.version,
    engines: meta.engines,
    dependencies: meta.dependencies || {},
    peerDependencies: meta.peerDependencies || {},
    recommendedDevDependencies: {
      '@playwright/test': meta.peerDependencies['@playwright/test'],
      eslint: '^9.18.0',
    },
    recommendedScripts: cliTools.DEFAULT_CONSUMER_SCRIPTS,
    samplePackageJsonSnippet: JSON.stringify(
      {
        dependencies: sampleTargetPkg.dependencies,
        devDependencies: sampleTargetPkg.devDependencies,
        scripts: cliTools.DEFAULT_CONSUMER_SCRIPTS,
      },
      null,
      2
    ),
    compatibility: cliTools.checkCompatibility({
      targetPkg: sampleTargetPkg,
      frameworkPkg: meta,
    }),
  };
}

function analyzeCompatibility(payload = {}) {
  const meta = cliTools.getPackageMeta();
  let targetPkg = {};

  if (typeof payload.packageJsonText === 'string' && payload.packageJsonText.trim()) {
    try {
      targetPkg = JSON.parse(payload.packageJsonText);
    } catch {
      throw new AppError('Provided package.json content is not valid JSON.', 400);
    }
  } else {
    targetPkg = {
      type: payload.moduleType === 'module' ? 'module' : 'commonjs',
      dependencies: payload.dependencies || { [meta.name]: `^${meta.version}` },
      devDependencies: payload.playwrightVersion
        ? { '@playwright/test': String(payload.playwrightVersion).trim() }
        : {},
    };
  }

  return cliTools.checkCompatibility({
    nodeVersion: payload.nodeVersion ? String(payload.nodeVersion).trim() : process.versions.node,
    targetPkg,
    frameworkPkg: meta,
  });
}

function generateInstallCommands(options = {}) {
  const meta = cliTools.getPackageMeta();
  const packageName = sanitizePackageName(options.packageName, meta.name);
  const manager = ['npm', 'pnpm', 'yarn'].includes(options.packageManager) ? options.packageManager : 'npm';
  const sourceMode = ['registry', 'tarball', 'github', 'local'].includes(options.sourceMode)
    ? options.sourceMode
    : 'registry';
  const template = options.template === 'minimal' ? 'minimal' : 'standard';
  const forceFlag = options.force ? ' --force' : '';
  const dryRunFlag = options.dryRun ? ' --dry-run' : '';

  const installTargets = {
    registry: `${packageName}@^${meta.version}`,
    tarball: `./${packageName.replace('@', '').replace('/', '-')}-${meta.version}.tgz`,
    github: 'github:QA-Rajendra/qarp_Playwright_Framework_Guide#pkg',
    local: `file:../QAframeworkExaplin/packages/playwright-qa-framework`,
  };
  const pkgTarget = installTargets[sourceMode];

  const installCommandByManager = {
    npm: `npm install ${pkgTarget}\nnpm install -D @playwright/test\nnpx playwright install chromium`,
    pnpm: `pnpm add ${pkgTarget}\npnpm add -D @playwright/test\npnpm exec playwright install chromium`,
    yarn: `yarn add ${pkgTarget}\nyarn add -D @playwright/test\nyarn playwright install chromium`,
  };

  const scopeMatch = packageName.match(/^(@[^/]+)\//);
  const scopeArg = scopeMatch ? ` --scope ${scopeMatch[1]}` : ` --package ${packageName}`;
  const npxInitCommand =
    sourceMode === 'github'
      ? `npx -p github:QA-Rajendra/qarp_Playwright_Framework_Guide#pkg qarp-qa init --template ${template}${forceFlag}${dryRunFlag}\n# Or launch QARP UI & auto-setup in one command:\nnpx -p github:QA-Rajendra/qarp_Playwright_Framework_Guide#pkg qarp-qa ui --auto-init`
      : `npx ${packageName} init --template ${template}${packageName !== meta.name ? scopeArg : ''}${forceFlag}${dryRunFlag}`;

  const plan = cliTools.planScaffold({
    targetDir: path.join(SANDBOX_PROJECTS_DIR, 'preview-project'),
    template,
    packageName,
    force: Boolean(options.force),
  });

  return {
    packageName,
    version: meta.version,
    packageManager: manager,
    sourceMode,
    template,
    installCommand: installCommandByManager[manager],
    npxInitCommand,
    verifyCommand: `npx qarp-qa doctor\nnpx qarp-qa syntax\nnpx qarp-qa ui\nnpx playwright test --list`,
    packageJsonDependencyBlock: JSON.stringify(
      {
        dependencies: {
          [packageName]:
            sourceMode === 'tarball'
              ? `file:${pkgTarget}`
              : sourceMode === 'github' || sourceMode === 'local'
                ? pkgTarget
                : `^${meta.version}`,
        },
        devDependencies: {
          '@playwright/test': meta.peerDependencies['@playwright/test'],
        },
      },
      null,
      2
    ),
    plannedFiles: plan.files.map((item) => ({ path: item.relativePath, action: item.action })),
    plannedDirectories: plan.directories,
  };
}

async function exportFrameworkPackage(options = {}) {
  const meta = cliTools.getPackageMeta();
  const packageName = sanitizePackageName(options.packageName, meta.name);
  fs.mkdirSync(EXPORTS_DIR, { recursive: true });

  const useCustomStage = packageName !== meta.name;
  let packSourceDir = PACKAGE_ROOT;
  let tempStageDir = null;

  try {
    if (useCustomStage) {
      tempStageDir = fs.mkdtempSync(path.join(os.tmpdir(), 'qarp-pack-'));
      copyDirSync(PACKAGE_ROOT, tempStageDir);
      const stagedPkgPath = path.join(tempStageDir, 'package.json');
      const stagedPkg = JSON.parse(fs.readFileSync(stagedPkgPath, 'utf8'));
      stagedPkg.name = packageName;
      fs.writeFileSync(stagedPkgPath, JSON.stringify(stagedPkg, null, 2) + '\n', 'utf8');
      packSourceDir = tempStageDir;
    }

    const runner = resolveNpmRunner();
    const { stdout } = await execFileAsync(
      runner.command,
      [...runner.prefixArgs, 'pack', '--json', '--pack-destination', EXPORTS_DIR],
      { cwd: packSourceDir, timeout: 30_000 }
    );

    const parsed = JSON.parse(stdout.trim());
    const packInfo = Array.isArray(parsed) ? parsed[0] : parsed;
    const tarballName = packInfo.filename;
    const tarballPath = path.join(EXPORTS_DIR, tarballName);
    const stat = fs.statSync(tarballPath);

    const state = readState();
    state.installations.unshift({
      id: `exp-${Date.now()}`,
      projectName: 'package-tarball-export',
      targetPath: `backend/exports/${tarballName}`,
      packageName,
      version: packInfo.version || meta.version,
      method: 'npm pack',
      template: 'package',
      status: 'exported',
      timestamp: new Date().toISOString(),
      notes: `Generated installable archive (${stat.size} bytes, ${packInfo.entryCount || 'all'} entries).`,
    });
    state.installations = state.installations.slice(0, 100);
    writeState(state);

    return {
      filename: tarballName,
      packageName,
      version: packInfo.version || meta.version,
      sizeBytes: stat.size,
      entryCount: packInfo.entryCount || (Array.isArray(packInfo.files) ? packInfo.files.length : 0),
      integrity: packInfo.integrity || '',
      shasum: packInfo.shasum || '',
      downloadUrl: `/api/distribution/download/${encodeURIComponent(tarballName)}`,
      installFromTarballCommand: `npm install ./${tarballName}`,
      files: Array.isArray(packInfo.files) ? packInfo.files.map((f) => f.path) : [],
    };
  } catch (err) {
    throw new AppError(`Failed to pack framework tarball: ${err.message}`, 500);
  } finally {
    if (tempStageDir && fs.existsSync(tempStageDir)) {
      fs.rmSync(tempStageDir, { recursive: true, force: true });
    }
  }
}

function resolveExportArchivePath(filename) {
  const cleanName = typeof filename === 'string' ? filename.trim() : '';
  if (!cleanName || !/^[a-zA-Z0-9._-]+\.tgz$/.test(cleanName)) {
    throw new AppError('Invalid archive filename.', 400);
  }
  const fullPath = path.resolve(EXPORTS_DIR, cleanName);
  const rel = path.relative(EXPORTS_DIR, fullPath);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new AppError('Invalid archive path.', 403);
  }
  if (!fs.existsSync(fullPath)) {
    throw new AppError(`Export archive "${cleanName}" not found.`, 404);
  }
  return fullPath;
}

function initializeSandboxProject(options = {}) {
  const meta = cliTools.getPackageMeta();
  const packageName = sanitizePackageName(options.packageName, meta.name);
  const template = options.template === 'minimal' ? 'minimal' : 'standard';
  const dryRun = Boolean(options.dryRun);
  const force = Boolean(options.force);
  const rawProjectName = typeof options.projectName === 'string' && options.projectName.trim()
    ? options.projectName.trim()
    : 'demo-consumer-suite';
  const safeProjectSlug = rawProjectName.toLowerCase().replace(/[^a-z0-9-_]/g, '-').replace(/^-+|-+$/g, '') || 'demo-consumer-suite';

  const targetDir = path.resolve(SANDBOX_PROJECTS_DIR, safeProjectSlug);
  const result = cliTools.initProject({
    targetDir,
    template,
    packageName,
    force,
    dryRun,
  });

  if (!dryRun) {
    const state = readState();
    state.installations.unshift({
      id: `init-${Date.now()}`,
      projectName: safeProjectSlug,
      targetPath: `backend/exports/projects/${safeProjectSlug}`,
      packageName,
      version: meta.version,
      method: 'npx init (UI)',
      template,
      status: result.compatibility.compatible ? 'installed' : 'warning',
      timestamp: new Date().toISOString(),
      notes: `Scaffolded ${result.files.length} files via reusable CLI initializer.`,
    });
    state.installations = state.installations.slice(0, 100);
    writeState(state);
  }

  return result;
}

function getVersionInfo() {
  const meta = cliTools.getPackageMeta();
  const state = readState();
  return {
    packageName: meta.name,
    currentVersion: meta.version,
    engines: meta.engines,
    peerDependencies: meta.peerDependencies,
    updateCommands: {
      minorOrPatch: `npm update ${meta.name}`,
      latest: `npm install ${meta.name}@latest`,
      checkOutdated: `npm outdated ${meta.name}`,
    },
    releases: state.releases,
  };
}

function bumpFrameworkVersion({ releaseType = 'patch', notes = '' } = {}) {
  if (!['patch', 'minor', 'major'].includes(releaseType)) {
    throw new AppError('releaseType must be "patch", "minor", or "major".', 400);
  }

  const pkgPath = path.join(PACKAGE_ROOT, 'package.json');
  const meta = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  const parts = String(meta.version || '1.0.0').split('.').map((n) => Number.parseInt(n, 10) || 0);
  let [major, minor, patch] = parts;

  if (releaseType === 'major') {
    major += 1;
    minor = 0;
    patch = 0;
  } else if (releaseType === 'minor') {
    minor += 1;
    patch = 0;
  } else {
    patch += 1;
  }

  const nextVersion = `${major}.${minor}.${patch}`;
  meta.version = nextVersion;
  fs.writeFileSync(pkgPath, JSON.stringify(meta, null, 2) + '\n', 'utf8');

  const cleanNotes = typeof notes === 'string' && notes.trim()
    ? notes.trim().slice(0, 300)
    : `Published ${releaseType} release v${nextVersion}.`;

  const state = readState();
  state.releases.unshift({
    version: nextVersion,
    date: new Date().toISOString(),
    type: releaseType,
    breaking: releaseType === 'major',
    notes: cleanNotes,
    exportsCount: Object.keys(meta.exports || {}).length,
  });
  state.releases = state.releases.slice(0, 50);
  writeState(state);

  return getVersionInfo();
}

function getHistory({ query = '', status = 'all' } = {}) {
  const state = readState();
  const needle = String(query || '').trim().toLowerCase();
  const filtered = state.installations.filter((item) => {
    const statusOk = status === 'all' || item.status === status;
    if (!statusOk) return false;
    if (!needle) return true;
    return [item.projectName, item.packageName, item.method, item.template, item.version, item.notes]
      .filter(Boolean)
      .some((val) => String(val).toLowerCase().includes(needle));
  });
  return {
    total: state.installations.length,
    records: filtered,
  };
}

function addHistoryRecord(payload = {}) {
  const meta = cliTools.getPackageMeta();
  const projectName = typeof payload.projectName === 'string' ? payload.projectName.trim() : '';
  if (!projectName) {
    throw new AppError('projectName is required.', 400);
  }

  const record = {
    id: `inst-${Date.now()}`,
    projectName: projectName.slice(0, 80),
    targetPath: String(payload.targetPath || `../${projectName}`).slice(0, 140),
    packageName: sanitizePackageName(payload.packageName, meta.name),
    version: String(payload.version || meta.version).slice(0, 30),
    method: String(payload.method || 'npx init').slice(0, 40),
    template: String(payload.template || 'standard').slice(0, 30),
    status: ['installed', 'exported', 'warning', 'updated'].includes(payload.status) ? payload.status : 'installed',
    timestamp: new Date().toISOString(),
    notes: String(payload.notes || 'Recorded integration event.').slice(0, 240),
  };

  const state = readState();
  state.installations.unshift(record);
  state.installations = state.installations.slice(0, 100);
  writeState(state);
  return record;
}

function deleteHistoryRecord(id) {
  const targetId = typeof id === 'string' ? id.trim() : '';
  if (!targetId) {
    throw new AppError('History record id is required.', 400);
  }
  const state = readState();
  const before = state.installations.length;
  state.installations = state.installations.filter((item) => item.id !== targetId);
  if (state.installations.length === before) {
    throw new AppError(`History record "${targetId}" not found.`, 404);
  }
  writeState(state);
  return { deletedId: targetId };
}

module.exports = {
  getOverview,
  getPackageFileContent,
  getDependenciesReport,
  analyzeCompatibility,
  generateInstallCommands,
  exportFrameworkPackage,
  resolveExportArchivePath,
  initializeSandboxProject,
  getVersionInfo,
  bumpFrameworkVersion,
  getHistory,
  addHistoryRecord,
  deleteHistoryRecord,
};
