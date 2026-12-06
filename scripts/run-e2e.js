#!/usr/bin/env node
// Starts an isolated in-memory backend + Vite dev server, runs Cypress E2E tests,
// and cleanly shuts down both servers on completion.
const { spawn } = require('child_process');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const API_PORT = process.env.E2E_API_PORT || '5001';
const WEB_PORT = process.env.E2E_WEB_PORT || '3001';
const API_URL = `http://127.0.0.1:${API_PORT}`;
const WEB_URL = `http://127.0.0.1:${WEB_PORT}`;

const children = [];

function killChildren() {
  for (const child of children) {
    if (child && !child.killed) {
      child.kill('SIGTERM');
    }
  }
}

async function waitForUrl(url, label, childProc, timeoutMs = 60000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (childProc && childProc.exitCode !== null) {
      throw new Error(`${label} exited early with code ${childProc.exitCode}`);
    }
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // server not ready yet
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for ${label} at ${url}`);
}

async function main() {
  const extraCypressArgs = process.argv.slice(2);

  // 1. Start isolated in-memory backend server
  const backend = spawn(process.execPath, ['e2eServer.js'], {
    cwd: path.join(ROOT, 'backend'),
    env: { ...process.env, E2E_API_PORT: API_PORT },
    stdio: 'inherit',
  });
  children.push(backend);

  await waitForUrl(`${API_URL}/api/e2e/health`, 'E2E backend API', backend);

  // 2. Start Vite frontend pointed at the isolated E2E backend
  const viteBin = path.join(ROOT, 'frontend', 'node_modules', '.bin', 'vite');
  const frontend = spawn(
    viteBin,
    ['--port', WEB_PORT, '--strictPort', '--host', '127.0.0.1'],
    {
      cwd: path.join(ROOT, 'frontend'),
      env: { ...process.env, VITE_BACKEND_URL: API_URL, DISABLE_HMR: 'true' },
      stdio: 'inherit',
    }
  );
  children.push(frontend);

  await waitForUrl(WEB_URL, 'Vite frontend dev server', frontend);

  // 3. Run Cypress headless against the isolated stack
  const cypressEnv = { ...process.env, CYPRESS_API_URL: API_URL };
  delete cypressEnv.ELECTRON_RUN_AS_NODE;

  const cypressBin = path.join(ROOT, 'node_modules', '.bin', 'cypress');
  const cypress = spawn(
    cypressBin,
    ['run', '--config', `baseUrl=${WEB_URL}`, ...extraCypressArgs],
    {
      cwd: ROOT,
      env: cypressEnv,
      stdio: 'inherit',
    }
  );

  const exitCode = await new Promise((resolve) => {
    cypress.on('exit', (code) => resolve(code ?? 1));
  });

  killChildren();
  process.exit(exitCode);
}

process.on('SIGINT', () => {
  killChildren();
  process.exit(130);
});
process.on('SIGTERM', () => {
  killChildren();
  process.exit(143);
});

main().catch((err) => {
  console.error(err.message || err);
  killChildren();
  process.exit(1);
});
