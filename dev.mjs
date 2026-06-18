import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const colors = {
  reset: '\x1b[0m',
  admin:  '\x1b[36m',  // Cyan
  mobile: '\x1b[35m',  // Magenta
  api:    '\x1b[32m',  // Green
  system: '\x1b[33m',  // Yellow
};

const processes = [];

function startProcess(name, command, args, cwd, color) {
  console.log(`${colors.system}[System] Starting ${name}...${colors.reset}`);

  const proc = spawn(command, args, {
    cwd,
    shell: true,
    stdio: 'pipe',
    env: { ...process.env, FORCE_COLOR: 'true' },
  });

  processes.push({ name, proc });

  proc.stdout.on('data', (data) => {
    data.toString().split('\n').forEach((line) => {
      if (line.trim()) console.log(`${color}[${name}]${colors.reset} ${line.trim()}`);
    });
  });

  proc.stderr.on('data', (data) => {
    data.toString().split('\n').forEach((line) => {
      if (line.trim()) console.error(`${color}[${name} ERR]${colors.reset} ${line.trim()}`);
    });
  });

  proc.on('close', (code) => {
    console.log(`${colors.system}[System] ${name} exited with code ${code}${colors.reset}`);
  });

  return proc;
}

function cleanup() {
  console.log(`\n${colors.system}[System] Shutting down all services...${colors.reset}`);
  processes.forEach(({ name, proc }) => {
    if (proc.pid) {
      console.log(`${colors.system}[System] Stopping ${name} (PID: ${proc.pid})${colors.reset}`);
      if (process.platform === 'win32') {
        spawn('taskkill', ['/pid', proc.pid, '/f', '/t']);
      } else {
        proc.kill('SIGINT');
      }
    }
  });
  process.exit();
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
process.on('exit', () => {
  processes.forEach(({ proc }) => {
    if (proc.pid) {
      if (process.platform === 'win32') {
        spawn('taskkill', ['/pid', proc.pid, '/f', '/t']);
      } else {
        proc.kill();
      }
    }
  });
});

// ─────────────────────────────────────────────────────────────
//  Services
//  • Admin (Next.js)  → internal port 8082 → exposed on 8082
//  • Mobile (Expo)    → internal port 8083 → proxied via /mobile
//  • API   (FastAPI)  → internal port 8000 → proxied via /api
// ─────────────────────────────────────────────────────────────

// 1. Admin (Next.js) – the unified entry point at port 8082
startProcess(
  'Admin',
  'npm',
  ['run', 'dev', '--workspace=apps/admin'],
  __dirname,
  colors.admin
);

// 2. Mobile (Expo Web) – internal port 8083
startProcess(
  'Mobile',
  'npx',
  ['expo', 'start', '--web', '--port', '8083', '--offline'],
  path.join(__dirname, 'apps', 'mobile'),
  colors.mobile
);

// 3. API (FastAPI) – internal port 8000
startProcess('API', 'npm', ['run', 'dev:api'], __dirname, colors.api);

console.log(`
${colors.system}================================================================${colors.reset}
${colors.system}🚀  OfferHub Sri Lanka — All-in-One Dev Server${colors.reset}
${colors.system}================================================================${colors.reset}

  ${colors.admin}▶  Admin Dashboard   →  http://localhost:8082/${colors.reset}
  ${colors.mobile}▶  Mobile Preview    →  http://localhost:8082/mobile${colors.reset}
  ${colors.api}▶  API Docs          →  http://localhost:8082/api/docs${colors.reset}

${colors.system}================================================================${colors.reset}
`);
