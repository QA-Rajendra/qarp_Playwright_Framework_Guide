#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const PACKAGE_ROOT = path.resolve(__dirname, '..');
const TEMPLATES_ROOT = path.join(PACKAGE_ROOT, 'templates');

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
    { src: '.gitignore', dest: '.gitignore' },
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
  const next = {
    name: existingPkg.name || projectName,
    version: existingPkg.version || '1.0.0',
    private: existingPkg.private !== undefined ? existingPkg.private : true,
    ...existingPkg,
    scripts: {
      test: 'npx playwright test',
      'test:headed': 'npx playwright test --headed',
      'test:smoke': 'npx playwright test --grep "@smoke"',
      'report:custom': 'npx playwright show-report reports/results',
      'qa:doctor': 'npx qarp-qa doctor',
      ...(existingPkg.scripts || {}),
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

function parseCliArgs(argv) {
  const args = argv.slice(2);
  const command = args[0] && !args[0].startsWith('-') ? args[0] : 'init';
  const flags = { template: 'standard', force: false, dryRun: false, targetDir: process.cwd() };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--help' || arg === '-h') flags.help = true;
    else if (arg === '--version' || arg === '-v') flags.version = true;
    else if (arg === '--force') flags.force = true;
    else if (arg === '--dry-run') flags.dryRun = true;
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
  npx ${meta.name} doctor [targetDir]
  npx ${meta.name} deps

Options:
  --template <standard|minimal>  Starter template set (default: standard)
  --scope <@org>                 Custom npm package scope for generated imports
  --package <name>               Full npm package name override
  --force                        Overwrite existing files
  --dry-run                      Preview scaffold plan without writing files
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
  if (command === 'doctor') {
    const report = runDoctor(flags.targetDir);
    console.log(JSON.stringify(report, null, 2));
    process.exit(report.compatibility.compatible ? 0 : 1);
  }

  const result = initProject(flags);
  console.log(`\n[QARP CLI] ${result.dryRun ? 'Dry-run plan' : 'Initialized'} ${result.packageName}@${result.version} in ${result.targetDir}`);
  for (const file of result.files) {
    console.log(`  - [${file.action}] ${file.path}`);
  }
  console.log(`\nNext steps:\n  cd "${result.targetDir}"\n  npm install\n  npx playwright install chromium\n  npm test\n`);
}

module.exports = {
  getPackageMeta,
  checkCompatibility,
  planScaffold,
  initProject,
  runDoctor,
};
