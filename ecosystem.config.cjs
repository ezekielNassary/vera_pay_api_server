// One PM2 definition for both VeraPay services.
//
//   pm2 start ecosystem.config.cjs --env production
//   pm2 save && pm2 startup          # boot persistence on the VPS
//
//   verapay-api  -> api/  :3100  (Node/Express, MySQL)
//   verapay-web  -> web/  :3101  (built Vite site, static files + SPA fallback)
//
// nginx proxies api.verapay.co.tz -> 3100 and verapay.co.tz -> 3101, so neither
// port is exposed to the internet directly.
//
// Operational notes:
//   - `pm2 reload verapay-web` only picks up a *new build*. Rebuild first:
//       npm --prefix web run build && pm2 reload verapay-web
//   - Both apps send process.send('ready'), which is what wait_ready waits for.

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
      script: 'server.cjs',
      interpreter: 'node',
      exec_mode: 'fork',
      instances: 1,
      max_memory_restart: '200M',
      env: { NODE_ENV: 'production', PORT: 3101 },
      env_production: { NODE_ENV: 'production', PORT: 3101 },
      env_development: { NODE_ENV: 'development', PORT: 3101 },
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
