const fs = require('fs');
const http = require('http');
const path = require('path');
const { URL } = require('url');
const { spawn } = require('child_process');

const PUBLIC_DIR = path.join(__dirname, 'public');
const PACKAGE_ROOT = path.resolve(__dirname, '..', '..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Request payload too large.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!chunks.length) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('Invalid JSON request body.'));
      }
    });
    req.on('error', reject);
  });
}

function resolveSafeFile(baseDir, rawRelPath) {
  const rel = typeof rawRelPath === 'string' ? rawRelPath.trim() : '';
  if (!rel || rel.includes('\0')) return null;
  const full = path.resolve(baseDir, rel);
  const diff = path.relative(baseDir, full);
  if (!diff || diff.startsWith('..') || path.isAbsolute(diff)) return null;
  if (!fs.existsSync(full) || !fs.statSync(full).isFile()) return null;
  return { full, rel: diff.replace(/\\/g, '/') };
}

function collectProjectInventory(projectRoot) {
  const skip = new Set(['node_modules', '.git', '.auth', 'test-results', 'playwright-report', 'reports']);
  const found = [];

  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true })
      .sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (!skip.has(entry.name)) walk(path.join(dir, entry.name));
      } else if (found.length < 200) {
        const full = path.join(dir, entry.name);
        const rel = path.relative(projectRoot, full).replace(/\\/g, '/');
        found.push({ path: rel, sizeBytes: fs.statSync(full).size });
      }
    }
  }

  walk(projectRoot);
  return found;
}

function collectFrameworkInventory() {
  const list = [];
  for (const folder of ['src', 'templates', 'bin']) {
    const base = path.join(PACKAGE_ROOT, folder);
    if (!fs.existsSync(base)) continue;
    const stack = [base];
    while (stack.length) {
      const current = stack.pop();
      for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
        const full = path.join(current, entry.name);
        if (entry.isDirectory()) {
          if (!full.includes(`${path.sep}src${path.sep}ui`)) stack.push(full);
        } else {
          list.push({
            path: path.relative(PACKAGE_ROOT, full).replace(/\\/g, '/'),
            sizeBytes: fs.statSync(full).size,
          });
        }
      }
    }
  }
  return list.sort((a, b) => a.path.localeCompare(b.path));
}

function openBrowserUrl(targetUrl) {
  try {
    if (process.platform === 'win32') {
      spawn('cmd', ['/c', 'start', '', targetUrl], { detached: true, stdio: 'ignore' }).unref();
    } else if (process.platform === 'darwin') {
      spawn('open', [targetUrl], { detached: true, stdio: 'ignore' }).unref();
    } else {
      spawn('xdg-open', [targetUrl], { detached: true, stdio: 'ignore' }).unref();
    }
  } catch {
    // Non-fatal if OS browser launch is unavailable
  }
}

function listenWithFallback(server, preferredPort) {
  return new Promise((resolve, reject) => {
    const onError = (err) => {
      if (err && err.code === 'EADDRINUSE' && preferredPort !== 0) {
        server.removeListener('error', onError);
        server.listen(0, '127.0.0.1', () => resolve(server.address().port));
      } else {
        reject(err);
      }
    };
    server.once('error', onError);
    server.listen(preferredPort, '127.0.0.1', () => {
      server.removeListener('error', onError);
      resolve(server.address().port);
    });
  });
}

function createUiServer({ targetDir = process.cwd(), cliTools }) {
  const projectRoot = path.resolve(targetDir);

  return http.createServer(async (req, res) => {
    try {
      const parsed = new URL(req.url || '/', 'http://127.0.0.1');
      const pathname = parsed.pathname;

      if (pathname === '/api/project/status' && req.method === 'GET') {
        const doctor = cliTools.runDoctor(projectRoot);
        const meta = cliTools.getPackageMeta();
        const pkgPath = path.join(projectRoot, 'package.json');
        const targetPkg = fs.existsSync(pkgPath) ? JSON.parse(fs.readFileSync(pkgPath, 'utf8')) : null;
        const customReport = path.join(projectRoot, 'reports', 'custom', 'index.html');
        const pwReport = path.join(projectRoot, 'reports', 'results', 'index.html');

        return sendJson(res, 200, {
          success: true,
          data: {
            projectRoot,
            projectName: (targetPkg && targetPkg.name) || path.basename(projectRoot),
            doctor,
            targetPackageJson: targetPkg,
            reports: {
              customReady: fs.existsSync(customReport),
              customUrl: '/project-reports/custom/index.html',
              resultsReady: fs.existsSync(pwReport),
              resultsUrl: '/project-reports/results/index.html',
            },
            projectFiles: collectProjectInventory(projectRoot),
            frameworkMeta: {
              name: meta.name,
              version: meta.version,
              exports: meta.exports,
              dependencies: meta.dependencies,
              peerDependencies: meta.peerDependencies,
              engines: meta.engines,
              scripts: cliTools.DEFAULT_CONSUMER_SCRIPTS,
            },
            frameworkFiles: collectFrameworkInventory(),
          },
        });
      }

      if (pathname === '/api/project/file' && req.method === 'GET') {
        const scope = parsed.searchParams.get('scope') === 'framework' ? 'framework' : 'project';
        const root = scope === 'framework' ? PACKAGE_ROOT : projectRoot;
        const found = resolveSafeFile(root, parsed.searchParams.get('path'));
        if (!found) {
          return sendJson(res, 404, { success: false, message: 'Requested file not found.' });
        }
        return sendJson(res, 200, {
          success: true,
          data: {
            scope,
            path: found.rel,
            content: fs.readFileSync(found.full, 'utf8'),
          },
        });
      }

      if (pathname === '/api/project/doctor' && req.method === 'GET') {
        return sendJson(res, 200, { success: true, data: cliTools.runDoctor(projectRoot) });
      }

      if (pathname === '/api/project/syntax' && req.method === 'GET') {
        const includeList = parsed.searchParams.get('list') !== 'false';
        const report = cliTools.runSyntaxCheck(projectRoot, { includeList });
        return sendJson(res, 200, { success: true, data: report });
      }

      if (pathname === '/api/project/init' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const result = cliTools.initProject({
          targetDir: projectRoot,
          template: body.template === 'minimal' ? 'minimal' : 'standard',
          packageName: typeof body.packageName === 'string' && body.packageName.trim() ? body.packageName.trim() : undefined,
          force: Boolean(body.force),
          dryRun: Boolean(body.dryRun),
        });
        return sendJson(res, 200, { success: true, data: result });
      }

      if (pathname.startsWith('/project-reports/') && req.method === 'GET') {
        const rel = pathname.slice('/project-reports/'.length);
        const found = resolveSafeFile(path.join(projectRoot, 'reports'), rel);
        if (!found) {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Report file not found');
          return;
        }
        const ext = path.extname(found.full).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        fs.createReadStream(found.full).pipe(res);
        return;
      }

      // Serve built-in QARP UI public assets
      const assetRel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
      const staticAsset = resolveSafeFile(PUBLIC_DIR, assetRel);
      if (!staticAsset) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }
      const ext = path.extname(staticAsset.full).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(staticAsset.full).pipe(res);
    } catch (err) {
      sendJson(res, 500, { success: false, message: err && err.message ? err.message : 'Internal server error' });
    }
  });
}

async function startUiServer({ targetDir = process.cwd(), port = 5050, open = true, autoInit = false, cliTools } = {}) {
  const tools = cliTools || require('../../bin/cli');
  const resolvedRoot = path.resolve(targetDir);

  if (autoInit) {
    tools.initProject({ targetDir: resolvedRoot, template: 'standard', force: false, dryRun: false });
  }

  const server = createUiServer({ targetDir: resolvedRoot, cliTools: tools });
  const actualPort = await listenWithFallback(server, port);
  const url = `http://127.0.0.1:${actualPort}`;

  console.log(`\n[QARP UI] Running for project: ${resolvedRoot}`);
  console.log(`[QARP UI] Open in browser: ${url}  (Ctrl+C to stop)\n`);

  if (open) {
    openBrowserUrl(url);
  }

  return { server, port: actualPort, url, targetDir: resolvedRoot };
}

module.exports = {
  createUiServer,
  startUiServer,
};
