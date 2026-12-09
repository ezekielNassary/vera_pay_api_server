// One PM2 definition for both VeraPay services.
//
//   pm2 start ecosystem.config.cjs --env production
//   pm2 save && pm2 startup          # boot persistence on the VPS
//
//   verapay-api       -> api/       :3100  (Express + MySQL)
//   verapay-web       -> web/       :3101  (marketing site, verapay.co.tz)
//   verapay-merchant  -> merchant/  :3102  (merchant.verapay.co.tz)
//   verapay-admin     -> admin/     :3103  (admin.verapay.co.tz)
//
// The three front-ends all run scripts/static-server.cjs with a different cwd and
// PORT, so cache headers, SPA fallback and the ready signal stay identical.
//
// nginx proxies each hostname to its loopback port, so nothing is exposed
// directly:
//   verapay.co.tz          -> 3101
//   merchant.verapay.co.tz -> 3102
//   admin.verapay.co.tz    -> 3103
//   api.verapay.co.tz      -> 3100
//
// Operational notes:
//   - `pm2 reload verapay-web` only picks up a *new build*. Rebuild first:
//       npm --prefix web run build && pm2 reload verapay-web
//   - Every app sends process.send('ready'), which is what wait_ready waits for.

const path = require('path');

const shared = {
  autorestart: true,
  watch: false,
  max_restarts: 10,
  min_uptime: '10s',
  restart_delay: 1000,
  exp_backoff_restart_delay: 2000,
  wait_ready: true,
  listen_timeout: 10000,
  kill_timeout: 10000,
  time: true,
  merge_logs: true,
  out_file: path.join(__dirname, 'logs', 'pm2-out.log'),
  error_file: path.join(__dirname, 'logs', 'pm2-error.log'),
};

module.exports = {
  apps: [
    {
      ...shared,
      name: 'verapay-api',
      cwd: path.join(__dirname, 'api'),
      script: 'src/index.js',
      interpreter: 'node',
      exec_mode: 'fork',
      instances: 1,
      max_memory_restart: '400M',
      env: { NODE_ENV: 'production', PORT: 3100 },
      env_production: { NODE_ENV: 'production', PORT: 3100 },
      env_development: { NODE_ENV: 'development', PORT: 3100 },
    },
    {
      ...shared,
      name: 'verapay-web',
      cwd: path.join(__dirname, 'web'),
      script: path.join(__dirname, 'scripts', 'static-server.cjs'),
      interpreter: 'node',
      exec_mode: 'fork',
      instances: 1,
      max_memory_restart: '200M',
      env: { NODE_ENV: 'production', PORT: 3101, APP_NAME: 'verapay-web' },
      env_production: { NODE_ENV: 'production', PORT: 3101, APP_NAME: 'verapay-web' },
      env_development: { NODE_ENV: 'development', PORT: 3101, APP_NAME: 'verapay-web' },
    },
    {
      ...shared,
      name: 'verapay-merchant',
      cwd: path.join(__dirname, 'merchant'),
      script: path.join(__dirname, 'scripts', 'static-server.cjs'),
      interpreter: 'node',
      exec_mode: 'fork',
      instances: 1,
      max_memory_restart: '200M',
      env: { NODE_ENV: 'production', PORT: 3102, APP_NAME: 'verapay-merchant' },
      env_production: { NODE_ENV: 'production', PORT: 3102, APP_NAME: 'verapay-merchant' },
      env_development: { NODE_ENV: 'development', PORT: 3102, APP_NAME: 'verapay-merchant' },
    },
    {
      ...shared,
      name: 'verapay-admin',
      cwd: path.join(__dirname, 'admin'),
      script: path.join(__dirname, 'scripts', 'static-server.cjs'),
      interpreter: 'node',
      exec_mode: 'fork',
      instances: 1,
      max_memory_restart: '200M',
      env: { NODE_ENV: 'production', PORT: 3103, APP_NAME: 'verapay-admin' },
      env_production: { NODE_ENV: 'production', PORT: 3103, APP_NAME: 'verapay-admin' },
      env_development: { NODE_ENV: 'development', PORT: 3103, APP_NAME: 'verapay-admin' },
    },
  ],

  // Optional git-based deploys: `pm2 deploy production setup`, then
  // `pm2 deploy production`. Fill in the placeholders before enabling.
  // deploy: {
  //   production: {
  //     user: 'deploy',
  //     host: ['203.0.113.10'],
  //     ref: 'origin/main',
  //     repo: 'git@github.com:ezekielNassary/vera_pay_api_server.git',
  //     path: '/var/www/verapay',
  //     ssh_options: 'StrictHostKeyChecking=no',
  //     'post-deploy':
  //       'npm --prefix api ci --omit=dev && ' +
  //       'npm --prefix web ci --include=dev && npm --prefix web run build && ' +
  //       'pm2 reload ecosystem.config.cjs --env production && pm2 save',
  //   },
  // },
};
