// PM2 process definition for the VeraPay API (VPS).
//
//   pm2 start ecosystem.config.cjs --env production
//   pm2 save            # persist across reboots
//   pm2 startup         # one-time: print the command that enables boot start
//
// Division of configuration:
//   - This file: deployment settings (NODE_ENV, PORT, restart policy, logs).
//   - .env (gitignored, lives only on the server): secrets such as DB_PASSWORD.
//   dotenv never overwrites a key that already exists in process.env, so the
//   values below win over .env if both define the same key.
//
// Common operations:
//   pm2 reload verapay-api      # zero-downtime reload (waits for the ready signal)
//   pm2 logs verapay-api
//   pm2 monit
module.exports = {
  apps: [
    {
      name: 'verapay-api',
      script: 'src/index.js',
      cwd: __dirname,
      interpreter: 'node',

      // Fork with a single instance on purpose:
      //  - one MySQL pool sized by DB_POOL_SIZE, not N pools
      //  - no shared cache yet, so anything that must happen exactly once
      //    (Selcom webhook crediting, settlement runs) has one owner
      // Move to exec_mode: 'cluster' with instances: 'max' only after every
      // background action is either idempotent in MySQL or behind a queue.
      exec_mode: 'fork',
      instances: 1,

      // Restart policy: survive crashes, but stop thrashing on a recurring
      // config error (max_restarts within min_uptime triggers "errored").
      autorestart: true,
      watch: false,
      max_restarts: 10,
      min_uptime: '10s',
      restart_delay: 1000,
      exp_backoff_restart_delay: 2000,
      max_memory_restart: '400M',

      // src/index.js sends process.send('ready') once it is listening, so a
      // reload only moves traffic after the new process answers.
      wait_ready: true,
      listen_timeout: 10000,

      // Matches the 10s graceful-shutdown budget in src/index.js: SIGTERM,
      // close the HTTP server, drain the pool, then exit.
      kill_timeout: 10000,
      shutdown_with_message: false,

      time: true,
      merge_logs: true,
      out_file: './logs/pm2-out.log',
      error_file: './logs/pm2-error.log',

      // Defaults are production on purpose: a forgotten `--env` flag must not
      // ship development error verbosity to a payment API.
      env: {
        NODE_ENV: 'production',
        PORT: 3100,
      },

      // `pm2 start ecosystem.config.cjs --env production` (same as default).
      env_production: {
        NODE_ENV: 'production',
        PORT: 3100,
      },

      // Local runs under PM2: `pm2 start ecosystem.config.cjs --env development`.
      env_development: {
        NODE_ENV: 'development',
        PORT: 3100,
      },
    },
  ],

  // ---------------------------------------------------------------------------
  // Optional: deploy straight from git with `pm2 deploy production setup` then
  // `pm2 deploy production`. Uncomment and fill in the placeholders first —
  // leaving fake hosts here only makes the failure happen later and louder.
  // ---------------------------------------------------------------------------
  // deploy: {
  //   production: {
  //     user: 'deploy',
  //     host: ['203.0.113.10'],
  //     ref: 'origin/main',
  //     repo: 'git@github.com:ezekielNassary/verapay.git',
  //     path: '/var/www/verapay',
  //     ssh_options: 'StrictHostKeyChecking=no',
  //     'pre-deploy-local': 'echo "Deploying VeraPay API"',
  //     'post-deploy':
  //       'npm ci --omit=dev && mkdir -p logs && ' +
  //       'pm2 reload ecosystem.config.cjs --env production && pm2 save',
  //   },
  // },
};
