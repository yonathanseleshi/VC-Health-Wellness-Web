import {spawn} from 'node:child_process';

const port = process.env.PORT || '3000';
const disableHmr =
  process.env.DISABLE_HMR === 'true' ||
  process.env.DISABLE_HMR === '1' ||
  process.argv.includes('--no-hmr');
const isPreviewEnvironment =
  Boolean(process.env.APP_URL) ||
  Boolean(process.env.DISABLE_HMR) ||
  Boolean(process.env.CLOUD_RUN_JOB) ||
  process.argv.includes('--preview');

const args = ['serve', `--port=${port}`];

if (isPreviewEnvironment) {
  args.push('--host=0.0.0.0', '--allowed-hosts=true');
}

if (disableHmr) {
  args.push('--live-reload=false');
}

const ngCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const child = spawn(ngCmd, ['ng', ...args], {
  stdio: 'inherit',
  env: process.env,
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
