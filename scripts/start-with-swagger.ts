/**
 * Starts Nest and opens Swagger in the default browser when the server is ready.
 * Usage: ts-node scripts/start-with-swagger.ts [--watch]
 */
import { spawn, exec } from 'child_process';
import http from 'http';
import path from 'path';

const SWAGGER_URL = 'http://localhost:3000/api/docs';
const MAX_ATTEMPTS = 90;
const POLL_MS = 1000;
const watchMode = process.argv.includes('--watch');

let browserOpened = false;

function openBrowser(url: string): void {
  if (browserOpened) {
    return;
  }
  browserOpened = true;

  const command =
    process.platform === 'win32'
      ? `start "" "${url}"`
      : process.platform === 'darwin'
        ? `open "${url}"`
        : `xdg-open "${url}"`;

  exec(command, (error) => {
    if (error) {
      console.log(`\nOpen Swagger manually: ${url}\n`);
    } else {
      console.log(`\nSwagger: ${url}\n`);
    }
  });
}

function waitForServer(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    let attempts = 0;

    const check = () => {
      const request = http.get(url, (response) => {
        response.resume();
        if (response.statusCode && response.statusCode < 500) {
          resolve();
          return;
        }
        retry();
      });

      request.on('error', retry);
      request.setTimeout(2000, () => {
        request.destroy();
        retry();
      });
    };

    const retry = () => {
      attempts += 1;
      if (attempts >= MAX_ATTEMPTS) {
        reject(new Error(`Server not ready after ${MAX_ATTEMPTS} seconds`));
        return;
      }
      setTimeout(check, POLL_MS);
    };

    check();
  });
}

const projectRoot = path.resolve(__dirname, '..');
const isWindows = process.platform === 'win32';
const nestCommand = isWindows ? 'npx.cmd' : 'npx';
const nestArgs = watchMode
  ? ['nest', 'start', '--watch']
  : ['nest', 'start'];

console.log(
  watchMode
    ? 'Starting NestJS (watch mode)...'
    : 'Starting NestJS...',
);
console.log(`Swagger will open at: ${SWAGGER_URL}\n`);

const nestProcess = spawn(nestCommand, nestArgs, {
  cwd: projectRoot,
  stdio: 'inherit',
  shell: isWindows,
});

waitForServer(SWAGGER_URL)
  .then(() => openBrowser(SWAGGER_URL))
  .catch((error) => {
    console.error(error.message);
    console.log(`Open Swagger manually: ${SWAGGER_URL}`);
  });

nestProcess.on('exit', (code) => {
  process.exit(code ?? 0);
});

process.on('SIGINT', () => {
  nestProcess.kill('SIGINT');
});

process.on('SIGTERM', () => {
  nestProcess.kill('SIGTERM');
});
