/**
 * Starts Nest in debug mode and opens Swagger in the default browser when the server is ready.
 * Usage: ts-node scripts/start-debug-swagger.ts
 */
import { spawn, exec } from 'child_process';
import http from 'http';
import path from 'path';

const SWAGGER_URL = 'http://localhost:3000/api/docs';
const MAX_ATTEMPTS = 90;
const POLL_MS = 1000;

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
const nestBin = path.join(projectRoot, 'node_modules', '@nestjs/cli', 'bin', 'nest.js');
const nestArgs = ['start', '--debug', '127.0.0.1:9229', '--watch'];

console.log('Starting NestJS in debug mode...');
console.log('Debug port: 9229');
console.log('Set breakpoints in src/controllers/ or src/services/, then attach the debugger.');
console.log('Press F5 and choose "Attach to NestJS (port 9229)" when you see "Waiting for debugger".');
console.log(`Swagger will open at: ${SWAGGER_URL}\n`);

const nestProcess = spawn(process.execPath, [nestBin, ...nestArgs], {
  cwd: projectRoot,
  stdio: 'inherit',
  env: {
    ...process.env,
    NEST_DEBUG: '1',
  },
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
