#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { startUiServer } = require('../src/ui/server');

const PACKAGE_ROOT = path.resolve(__dirname, '..');
const TEMPLATES_ROOT = path.join(PACKAGE_ROOT, 'templates');

const DEFAULT_CONSUMER_SCRIPTS = Object.freeze({
  pretest: 'npx qarp-qa syntax --no-list',
  test: 'npx playwright test',
  'test:headed': 'npx playwright test --headed',
  'test:smoke': 'npx playwright test --grep "@smoke"',
  'report:custom': 'npx playwright show-report reports/results',
  'qa:ui': 'npx qarp-qa ui',
  'qa:syntax': 'npx qarp-qa syntax',
  'qa:syntax:watch': 'npx qarp-qa syntax --watch',
  'qa:doctor': 'npx qarp-qa doctor',
});

function getPackageMeta() {
  return JSON.parse(fs.readFileSync(path.join(PACKAGE_ROOT, 'package.json'), 'utf8'));
}

function parseMajorMinor(versionStr) {
  const cleaned = String(versionStr || '').replace(/^[^\d]*/, '');
  const parts = cleaned.split('.').map((n) => Number.parseInt(n, 10));
  if (!Number.isFinite(parts[0])) return null;
  return { major: parts[0], minor: Number.isFinite(parts[1]) ? parts[1] : 0, raw: cleaned };
}

/**
 * Checks Node.js, Playwright peer dependency, ESM/CJS, and direct dependency compatibility.
 * @param {{ nodeVersion?: string, targetPkg?: object, frameworkPkg?: object }} [input]
 */
function checkCompatibility(input = {}) {
  const frameworkPkg = input.frameworkPkg || getPackageMeta();
  const nodeStr = input.nodeVersion || process.versions.node;
  const nodeVer = parseMajorMinor(nodeStr);
  const targetPkg = input.targetPkg || {};
  const allTargetDeps = {
    ...(targetPkg.dependencies || {}),
    ...(targetPkg.devDependencies || {}),
  };

  const issues = [];
  if (!nodeVer || nodeVer.major < 18) {
    issues.push({
      severity: 'error',
      package: 'node',
      message: `Node.js ${nodeStr} is below required >=18.0.0.`,
      recommendation: 'Upgrade Node.js to LTS v20 or v22.',
    });
  }

  const pwVersion = allTargetDeps['@playwright/test'];
  if (!pwVersion) {
    issues.push({
      severity: 'warn',
      package: '@playwright/test',
      message: 'Peer dependency "@playwright/test" (^1.48.0) is missing from target package.json.',
      recommendation: 'Run: npm install -D @playwright/test',
    });
  } else {
    const pwVer = parseMajorMinor(pwVersion);
    if (pwVer && (pwVer.major < 1 || (pwVer.major === 1 && pwVer.minor < 48))) {
      issues.push({
        severity: 'error',
        package: '@playwright/test',
        message: `@playwright/test "${pwVersion}" is older than required ^1.48.0.`,
        recommendation: 'Upgrade with: npm install -D @playwright/test@^1.48.0',
      });
    }
  }

  const fakerVerStr = allTargetDeps['@faker-js/faker'];
  if (fakerVerStr) {
    const fakerVer = parseMajorMinor(fakerVerStr);
    if (fakerVer && fakerVer.major < 8) {
      issues.push({
        severity: 'warn',
        package: '@faker-js/faker',
        message: `@faker-js/faker "${fakerVerStr}" may have legacy API differences vs ^9.0.0.`,
        recommendation: 'Align on @faker-js/faker@^9.0.0 to avoid duplicate bundle versions.',
      });
    }
  }

  const dotenvVerStr = allTargetDeps.dotenv;
  if (dotenvVerStr) {
    const dotenvVer = parseMajorMinor(dotenvVerStr);
    if (dotenvVer && dotenvVer.major < 16) {
      issues.push({
        severity: 'warn',
        package: 'dotenv',
        message: `dotenv "${dotenvVerStr}" is older than framework ^16.4.7.`,
        recommendation: 'Upgrade dotenv to ^16.4.7 for quiet option support.',
      });
    }
  }

  if (targetPkg.type === 'module') {
    issues.push({
      severity: 'warn',
      package: 'package.json ("type": "module")',
      message: 'Target project defaults to ESM while scaffolded templates use CommonJS (.js).',
      recommendation: 'Rename generated config/specs to .cjs or import package modules dynamically.',
    });
  }

  const hasErrors = issues.some((item) => item.severity === 'error');
  return {
    compatible: !hasErrors,
    status: hasErrors ? 'conflict' : issues.length ? 'warning' : 'compatible',
    nodeVersion: nodeStr,
    requiredNode: frameworkPkg.engines ? frameworkPkg.engines.node : '>=18.0.0',
    requiredPlaywright: (frameworkPkg.peerDependencies && frameworkPkg.peerDependencies['@playwright/test']) || '^1.48.0',
    issues,
  };
}

function buildTemplateList(templateMode = 'standard') {
  const baseFiles = [
    { src: '.env.example', dest: '.env.example' },
    { src: '.env.example', dest: '.env' },
    { src: 'gitignore.template', dest: '.gitignore' },
    { src: 'playwright.config.js', dest: 'playwright.config.js' },
    { src: 'tests/smoke.spec.js', dest: 'tests/smoke.spec.js' },
  ];

  if (templateMode === 'minimal') {
    return [
      ...baseFiles,
      { src: 'fixtures/projectFixture.js', dest: 'fixtures/projectFixture.js' },
      { src: 'pages/DashboardPage.js', dest: 'pages/DashboardPage.js' },
      { src: 'data/sampleData.js', dest: 'data/sampleData.js' },
    ];
  }

  return [
    ...baseFiles,
    { src: 'eslint.config.mjs', dest: 'eslint.config.mjs' },
    { src: 'fixtures/projectFixture.js', dest: 'fixtures/projectFixture.js' },
    { src: 'pages/DashboardPage.js', dest: 'pages/DashboardPage.js' },
    { src: 'data/sampleData.js', dest: 'data/sampleData.js' },
  ];
}

function mergeTargetPackageJson(existingPkg, packageName, frameworkVersion, projectName) {
  const existingScripts = { ...(existingPkg.scripts || {}) };
  if (typeof existingScripts.test === 'string' && existingScripts.test.includes('no test specified')) {
    delete existingScripts.test;
  }

  const next = {
    name: existingPkg.name || projectName,
    version: existingPkg.version || '1.0.0',
    private: existingPkg.private !== undefined ? existingPkg.private : true,
    ...existingPkg,
    scripts: {
      ...DEFAULT_CONSUMER_SCRIPTS,
      ...existingScripts,
    },
    dependencies: {
      ...(existingPkg.dependencies || {}),
      [packageName]: existingPkg.dependencies?.[packageName] || `^${frameworkVersion}`,
    },
    devDependencies: {
      '@playwright/test': existingPkg.devDependencies?.['@playwright/test'] || '^1.48.0',
      ...(existingPkg.devDependencies || {}),
    },
  };
  return next;
}

/**
 * Computes exact directories, files, and package.json changes for initialization.
 */
function planScaffold(options = {}) {
  const meta = getPackageMeta();
  const targetDir = path.resolve(options.targetDir || process.cwd());
  const templateMode = options.template === 'minimal' ? 'minimal' : 'standard';
  const packageName = options.packageName || (options.scope ? `${options.scope}/playwright-qa-framework` : meta.name);
  const force = Boolean(options.force);
  const pkgFile = path.join(targetDir, 'package.json');
  const existingPkg = fs.existsSync(pkgFile) ? JSON.parse(fs.readFileSync(pkgFile, 'utf8')) : {};

  const dirs = ['data', 'fixtures', 'pages', 'tests', '.auth', 'reports', 'reports/custom', 'reports/logs'];
  const fileEntries = buildTemplateList(templateMode).map((item) => {
    const templatePath = path.join(TEMPLATES_ROOT, item.src);
    const destPath = path.join(targetDir, item.dest);
    const exists = fs.existsSync(destPath);
    const rawContent = fs.readFileSync(templatePath, 'utf8');
    const content = rawContent.split('__QARP_PACKAGE__').join(packageName);
    const action = !exists ? 'create' : force ? 'overwrite' : 'skip';
    return {
      relativePath: item.dest,
      destPath,
      action,
      content,
    };
  });

  const mergedPkg = mergeTargetPackageJson(
    existingPkg,
    packageName,
    meta.version,
    path.basename(targetDir).toLowerCase().replace(/[^a-z0-9-_]/g, '-') || 'qa-project'
  );
  const compatibility = checkCompatibility({ targetPkg: mergedPkg, frameworkPkg: meta });

  return {
    targetDir,
    template: templateMode,
    packageName,
    version: meta.version,
    directories: dirs,
    files: fileEntries,
    packageJson: mergedPkg,
    compatibility,
  };
}

/**
 * Scaffolds a destination project cleanly (supports dryRun).
 */
function initProject(options = {}) {
  const dryRun = Boolean(options.dryRun);
  const plan = planScaffold(options);

  if (!dryRun) {
    if (!fs.existsSync(plan.targetDir)) {
      fs.mkdirSync(plan.targetDir, { recursive: true });
    }
    for (const relDir of plan.directories) {
      const fullDir = path.join(plan.targetDir, relDir);
      if (!fs.existsSync(fullDir)) {
        fs.mkdirSync(fullDir, { recursive: true });
      }
    }
    for (const file of plan.files) {
      if (file.action === 'skip') continue;
      fs.mkdirSync(path.dirname(file.destPath), { recursive: true });
      fs.writeFileSync(file.destPath, file.content, 'utf8');
    }
    fs.writeFileSync(
      path.join(plan.targetDir, 'package.json'),
      JSON.stringify(plan.packageJson, null, 2) + '\n',
      'utf8'
    );
  }

  return {
    dryRun,
    targetDir: plan.targetDir,
    packageName: plan.packageName,
    version: plan.version,
    template: plan.template,
    directories: plan.directories,
    files: plan.files.map(({ relativePath, action }) => ({ path: relativePath, action })),
    compatibility: plan.compatibility,
  };
}

function runDoctor(targetDir = process.cwd()) {
  const resolved = path.resolve(targetDir);
  const pkgPath = path.join(resolved, 'package.json');
  const pkg = fs.existsSync(pkgPath) ? JSON.parse(fs.readFileSync(pkgPath, 'utf8')) : {};
  const compatibility = checkCompatibility({ targetPkg: pkg });
  return {
    targetDir: resolved,
    hasPackageJson: fs.existsSync(pkgPath),
    hasEnvFile: fs.existsSync(path.join(resolved, '.env')),
    hasPlaywrightConfig: fs.existsSync(path.join(resolved, 'playwright.config.js')),
    compatibility,
  };
}

function collectJsFiles(rootDir) {
  const skipDirs = new Set(['node_modules', '.git', 'reports', 'test-results', 'playwright-report', '.auth']);
  const results = [];

  function walk(currentDir) {
    if (!fs.existsSync(currentDir)) return;
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (!skipDirs.has(entry.name)) {
          walk(path.join(currentDir, entry.name));
        }
      } else if (/\.(js|mjs|cjs)$/i.test(entry.name)) {
        results.push(path.join(currentDir, entry.name));
      }
    }
  }

  walk(rootDir);
  return results.sort();
}

/**
 * Runs Node JS syntax validation, optional local ESLint rules, and optional Playwright discovery.
 * @param {string} [targetDir=process.cwd()]
 * @param {{ includeList?: boolean, quiet?: boolean }} [options]
 */
function runSyntaxCheck(targetDir = process.cwd(), options = {}) {
  const resolved = path.resolve(targetDir);
  const files = collectJsFiles(resolved);
  const errors = [];

  for (const filePath of files) {
    const res = spawnSync(process.execPath, ['--check', filePath], { encoding: 'utf8' });
    if (res.status !== 0) {
      errors.push({
        check: 'node --check',
        file: path.relative(resolved, filePath).replace(/\\/g, '/'),
        message: (res.stderr || res.stdout || 'Syntax error').trim(),
      });
    }
  }

  let eslintRan = false;
  const localEslint = path.join(
    resolved,
    'node_modules',
    '.bin',
    process.platform === 'win32' ? 'eslint.cmd' : 'eslint'
  );
  if (fs.existsSync(localEslint) && files.length > 0) {
    eslintRan = true;
    const lintRes = spawnSync(localEslint, ['.'], {
      cwd: resolved,
      encoding: 'utf8',
      shell: process.platform === 'win32',
    });
    if (lintRes.status !== 0) {
      errors.push({
        check: 'eslint',
        file: '.',
        message: (lintRes.stdout || lintRes.stderr || 'ESLint reported errors').trim(),
      });
    }
  }

  let listRan = false;
  const hasLocalPw = fs.existsSync(path.join(resolved, 'node_modules', '@playwright', 'test'));
  if (options.includeList !== false && hasLocalPw) {
    listRan = true;
    const pwBin = path.join(
      resolved,
      'node_modules',
      '.bin',
      process.platform === 'win32' ? 'playwright.cmd' : 'playwright'
    );
    const listRes = spawnSync(pwBin, ['test', '--list'], {
      cwd: resolved,
      encoding: 'utf8',
      shell: process.platform === 'win32',
    });
    if (listRes.status !== 0) {
      errors.push({
        check: 'playwright test --list',
        file: 'tests/',
        message: (listRes.stderr || listRes.stdout || 'Playwright test discovery failed').trim(),
      });
    }
  }

  return {
    ok: errors.length === 0,
    targetDir: resolved,
    filesChecked: files.length,
    eslintRan,
    playwrightListRan: listRan,
    errors,
  };
}

function watchSyntax(targetDir = process.cwd(), options = {}) {
  const resolved = path.resolve(targetDir);
  const runOnce = () => {
    const report = runSyntaxCheck(resolved, options);
    const stamp = new Date().toLocaleTimeString();
    if (report.ok) {
      console.log(`[${stamp}] SYNTAX OK (${report.filesChecked} file(s), eslint=${report.eslintRan}, pwList=${report.playwrightListRan})`);
    } else {
      console.error(`[${stamp}] SYNTAX FAILED (${report.errors.length} issue(s)):`);
      for (const err of report.errors) {
        console.error(`  - [${err.check}] ${err.file}: ${err.message}`);
      }
    }
  };

  console.log(`[QARP Syntax Watch] Watching ${resolved} for .js/.mjs/.cjs edits (Ctrl+C to exit)...`);
  runOnce();

  let timer = null;
  const watcher = fs.watch(resolved, { recursive: true }, (_eventType, filename) => {
    if (!filename) return;
    const normalized = String(filename).replace(/\\/g, '/');
    if (/(^|\/)(node_modules|\.git|reports|test-results|playwright-report|\.auth)(\/|$)/.test(normalized)) {
      return;
    }
    if (!/\.(js|mjs|cjs)$/i.test(normalized)) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(runOnce, 250);
  });

  return watcher;
}

function parseCliArgs(argv) {
  const args = argv.slice(2);
  const command = args[0] && !args[0].startsWith('-') ? args[0] : 'init';
  const flags = {
    template: 'standard',
    force: false,
    dryRun: false,
    watch: false,
    noList: false,
    json: false,
    noOpen: false,
    autoInit: false,
    port: 5050,
    targetDir: process.cwd(),
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--help' || arg === '-h') flags.help = true;
    else if (arg === '--version' || arg === '-v') flags.version = true;
    else if (arg === '--force') flags.force = true;
    else if (arg === '--dry-run') flags.dryRun = true;
    else if (arg === '--watch' || arg === '-w') flags.watch = true;
    else if (arg === '--no-list') flags.noList = true;
    else if (arg === '--json') flags.json = true;
    else if (arg === '--no-open') flags.noOpen = true;
    else if (arg === '--auto-init') flags.autoInit = true;
    else if (arg === '--port' && args[i + 1]) flags.port = Number.parseInt(args[++i], 10) || 5050;
    else if (arg === '--template' && args[i + 1]) flags.template = args[++i];
    else if (arg === '--scope' && args[i + 1]) flags.scope = args[++i];
    else if (arg === '--package' && args[i + 1]) flags.packageName = args[++i];
    else if (i === 1 && !arg.startsWith('-')) flags.targetDir = path.resolve(arg);
  }

  return { command, flags };
}

function printHelp(meta) {
  console.log(`
${meta.name} v${meta.version} CLI

Usage:
  npx ${meta.name} init [targetDir] [options]
  npx ${meta.name} ui [targetDir] [--port 5050] [--auto-init] [--no-open]
  npx ${meta.name} syntax [targetDir] [--watch] [--no-list] [--json]
  npx ${meta.name} doctor [targetDir]
  npx ${meta.name} deps

Options:
  --template <standard|minimal>  Starter template set (default: standard)
  --scope <@org>                 Custom npm package scope for generated imports
  --package <name>               Full npm package name override
  --force                        Overwrite existing files
  --dry-run                      Preview scaffold plan without writing files
  --port <number>                Port for UI server (default: 5050, auto-fallbacks if busy)
  --auto-init                    Auto-initialize missing framework files before opening UI
  --no-open                      Do not auto-open browser when starting UI
  --watch, -w                    Re-run syntax check automatically on file edits
  --no-list                      Skip playwright test --list during fast pretest checks
  --json                         Print JSON output (syntax command)
  --version, -v                  Print package version
  --help, -h                     Show this help message
`);
}

if (require.main === module) {
  const meta = getPackageMeta();
  const { command, flags } = parseCliArgs(process.argv);

  if (flags.version || command === 'version') {
    console.log(meta.version);
    process.exit(0);
  }
  if (flags.help || command === 'help') {
    printHelp(meta);
    process.exit(0);
  }
  if (command === 'deps') {
    console.log(JSON.stringify({
      name: meta.name,
      version: meta.version,
      dependencies: meta.dependencies,
      peerDependencies: meta.peerDependencies,
      engines: meta.engines,
    }, null, 2));
    process.exit(0);
  }
  if (command === 'ui') {
    startUiServer({
      targetDir: flags.targetDir,
      port: flags.port,
      open: !flags.noOpen,
      autoInit: flags.autoInit,
      cliTools: {
        DEFAULT_CONSUMER_SCRIPTS,
        getPackageMeta,
        checkCompatibility,
        collectJsFiles,
        runSyntaxCheck,
        watchSyntax,
        planScaffold,
        initProject,
        runDoctor,
      },
    }).catch((err) => {
      console.error(`[QARP UI] Failed to start: ${err && err.message ? err.message : err}`);
      process.exit(1);
    });
  } else if (command === 'syntax') {
    if (flags.watch) {
      watchSyntax(flags.targetDir, { includeList: !flags.noList });
    } else {
      const report = runSyntaxCheck(flags.targetDir, { includeList: !flags.noList });
      if (flags.json) {
        console.log(JSON.stringify(report, null, 2));
      } else if (report.ok) {
        console.log(
          `[QARP Syntax] PASSED (${report.filesChecked} file(s), eslint=${report.eslintRan}, pwList=${report.playwrightListRan})`
        );
      } else {
        console.error(`[QARP Syntax] FAILED (${report.errors.length} error(s)):`);
        for (const err of report.errors) {
          console.error(`  - [${err.check}] ${err.file}: ${err.message}`);
        }
      }
      process.exit(report.ok ? 0 : 1);
    }
  } else if (command === 'doctor') {
    const report = runDoctor(flags.targetDir);
    console.log(JSON.stringify(report, null, 2));
    process.exit(report.compatibility.compatible ? 0 : 1);
  } else {
    const result = initProject(flags);
    console.log(`\n[QARP CLI] ${result.dryRun ? 'Dry-run plan' : 'Initialized'} ${result.packageName}@${result.version} in ${result.targetDir}`);
    for (const file of result.files) {
      console.log(`  - [${file.action}] ${file.path}`);
    }
    console.log(`\nNext steps:\n  cd "${result.targetDir}"\n  npm install\n  npx playwright install chromium\n  npm run qa:syntax\n  npm test\n`);
  }
}

module.exports = {
  DEFAULT_CONSUMER_SCRIPTS,
  getPackageMeta,
  checkCompatibility,
  collectJsFiles,
  runSyntaxCheck,
  watchSyntax,
  planScaffold,
  initProject,
  runDoctor,
  startUiServer,
};
