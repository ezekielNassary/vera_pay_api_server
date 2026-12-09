# VeraPay API Server

Payment network backend for VeraPay: one wallet network connecting customers
(NFC cards) and businesses (SoundBox devices), with merchant settlement through
Selcom.

Version 1.0 scope comes from the Technical System Guide — admin portal, vendor
portal, customer portal, SoundBox, Selcom integration and the financial engine.
This repository starts with the API backbone: config, HTTP layer, MySQL pool,
logging, error handling and health checks.

## Stack

- Node.js 18–22 LTS (tested on v22.23.5)
- Express 4
- MySQL 8 (`mysql2/promise`, connection pool)
- dotenv, helmet, cors, morgan

## Quick start

```bash
cd /home/easy-digital/Documents/WebProjects/verapay
cp .env.example .env      # then set DB_* values
npm install --include=dev
npm run dev               # nodemon, auto-restart
# or: npm start
```

Server: http://127.0.0.1:3100

```bash
curl http://127.0.0.1:3100/health
npm run health            # pass/fail probe for CI and ops
```

### Database

The app expects a dedicated MySQL database and user:

```sql
CREATE DATABASE verapay_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'verapay'@'127.0.0.1' IDENTIFIED BY 'strong-password';
GRANT ALL PRIVILEGES ON verapay_db.* TO 'verapay'@'127.0.0.1';
```

The pool is created lazily, so the server boots even when MySQL is down and
reports the outage through `/health/ready` instead of crashing.

> MySQL 8.4 defaults to `caching_sha2_password`. Over plain TCP that requires
> `allowPublicKeyRetrieval` (set automatically when `DB_SSL=false`) or TLS
> (`DB_SSL=true`). Without one of them the driver fails with
> `PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED`.

## Status dashboard

`GET /` serves a small self-contained page (no build step, no dependencies):

- Three green dots that fade in sequence while the API answers; amber when
  degraded, red when unreachable, and they slow down when offline.
- **Session uptime** counted from the moment the page loaded (client-side, keeps
  ticking even if the API stops responding).
- Database latency, server uptime and last-checked time, refreshed by polling
  `/health/ready` every 5 seconds.

The script lives in `src/public/status.js` rather than inline because helmet's
CSP (`script-src 'self'`) blocks inline scripts — the page silently stays on
"Checking status…" if it is inlined.

## Health endpoints

| Endpoint | Purpose | Behaviour |
| --- | --- | --- |
| `GET /health` | Liveness | Always `200` while the process serves HTTP; never touches MySQL |
| `GET /health/live` | Alias of liveness | Same as above |
| `GET /health/ready` | Readiness | `200` when MySQL answers, `503` when it does not |
| `GET /health/detailed` | Diagnostics | Readiness plus PID, Node version, memory and DB latency |

Sample `/health/ready`:

```json
{
  "status": "ok",
  "service": "VeraPay",
  "version": "0.1.0",
  "environment": "development",
  "uptimeSeconds": 4,
  "timestamp": "2026-12-09T06:51:18.634Z",
  "checks": { "database": { "status": "up", "latencyMs": 17.77 } }
}
```

Kubernetes/PM2 guidance: probe `/health` for liveness and `/health/ready` for
traffic, so a database outage drains traffic without restarting healthy pods.

## Other endpoints

| Endpoint | Purpose |
| --- | --- |
| `GET /` | Status dashboard (HTML) |
| `GET /status.js` | Dashboard script |
| `GET /api/v1/status` | Service banner as JSON |
| `GET /api/v1` | API root; feature routers mount here |

Every response carries an `x-request-id` header (client value echoed, otherwise
generated) so client reports can be matched to server logs.

Errors use one shape:

```json
{ "error": { "code": "NOT_FOUND", "message": "Route GET /nope does not exist" } }
```

`ApiError` helpers (`src/utils/ApiError.js`) provide `badRequest`, `unauthorized`,
`forbidden`, `notFound`, `conflict`, `tooManyRequests`, `internal`. MySQL
`ER_DUP_ENTRY` becomes `409 DUPLICATE_ENTRY`, malformed JSON becomes
`400 INVALID_JSON`, driver connection failures become `503`. 5xx messages are
hidden in production.

## Layout

```
verapay/
├── src/
│   ├── index.js              # listen, graceful shutdown, process guards
│   ├── app.js                # express wiring: security, parsing, routes, errors
│   ├── config/index.js       # env loading + validation
│   ├── db/pool.js            # lazy mysql2 pool, ping(), query(), close()
│   ├── routes/health.js      # health endpoints
│   ├── public/               # status dashboard (index.html + status.js)
│   ├── middleware/error.js   # not-found + central error handler
│   └── utils/                # logger, ApiError
├── scripts/health-check.js   # npm run health
├── ecosystem.config.cjs      # PM2 process definition for the VPS
├── logs/                     # PM2 output (gitignored except .gitkeep)
└── .env.example
```

## Conventions for the modules to come

- Money is stored as integers in the smallest unit (TZS cents) — never floats.
- Every wallet debit writes a ledger row in the same transaction; balances are
  derived from the ledger and reconciled, not trusted from a mutable column alone.
- Each successful payment carries a unique reference and is processed exactly
  once (idempotency key on reference + status transition guard).
- A failed or uncertain payment is never reported as successful; Selcom webhooks
  are verified before crediting a wallet, and crediting happens once.
- Vendors can only read their own merchant scope; admin-only actions are gated
  by role checks.

## Deploy on a VPS (PM2)

Prerequisites on the server: Node 20 or 22 LTS (`engines` caps at <23), MySQL 8,
and PM2 (`sudo npm install -g pm2`).

```bash
git clone <repo-url> /var/www/verapay && cd /var/www/verapay
cp .env.example .env          # production DB credentials, then: chmod 600 .env
npm ci --omit=dev
mkdir -p logs
pm2 start ecosystem.config.cjs --env production
pm2 save                      # survive reboots
pm2 startup systemd -u "$USER" --hp "$HOME"   # run the command it prints
```

`ecosystem.config.cjs` pins the process name (`verapay-api`), fork mode with one
instance, a 400 MB memory ceiling, `max_restarts: 10` inside `min_uptime: 10s`
so a config error stops instead of looping, `wait_ready` against the ready
signal sent from `src/index.js`, and a 10 s `kill_timeout` matching the app's
graceful shutdown.

**Config split:** deployment settings (NODE_ENV, PORT, log paths) live in the
ecosystem file; secrets stay in `.env` on the server. dotenv never overwrites an
existing `process.env` key, so PM2's values win when both define one. The default
`env` block is production, so a forgotten `--env` flag cannot leak development
error messages; use `--env development` for a local PM2 run.

### Day-to-day

```bash
pm2 reload verapay-api       # zero-downtime: new process must report ready
pm2 logs verapay-api --lines 100
pm2 monit
pm2 describe verapay-api
```

Deploys: `git pull && npm ci --omit=dev && pm2 reload verapay-api`.

Log rotation (PM2's own files grow forever otherwise):

```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 20M
pm2 set pm2-logrotate:retain 14
```

### nginx in front

```nginx
server {
    listen 443 ssl http2;
    server_name api.verapay.co.tz;

    # ... ssl_certificate lines / certbot ...

    location / {
        proxy_pass http://127.0.0.1:3100;
        proxy_http_version 1.1;
        proxy_set_header Host              $host;
        proxy_set_header X-Real-IP         $remote_addr;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 65s;   # matches server.keepAliveTimeout
    }
}
```

The app sets `trust proxy` to 1, so client IPs and rate limiting see the real
caller. Point an external monitor (UptimeRobot, Better Stack) at
`https://api.verapay.co.tz/health` — liveness only, so a database outage does
not page you as a dead server. Use `/health/ready` for a real-alerting check.

If the VPS is on a newer Node major, pin it: `nvm install 22 && nvm use 22`, and
`pm2 start ... --interpreter $(which node)` or set `interpreter` in the
ecosystem file. Dependency and ABI surprises on unsupported majors are the usual
cause of "works locally, dies on the server".

## Roadmap (guide sections)

1. Schema + migrations: merchants, merchant_users, devices, cards, customers,
   wallets, ledger_entries, transactions, recharges, settlements, commissions,
   audit_logs.
2. Auth: admin/vendor/customer sessions, role guards, device credentials.
3. Merchant onboarding with `VPM000001`-style ID issuance and approval workflow.
4. Device lifecycle (register → assign → activate → suspend/replace/deactivate).
5. Card registration and activation (`card_id` alone is never sufficient).
6. Wallet recharge via Selcom checkout with verified, single-credit settlement.
7. NFC purchase flow: debit wallet and credit merchant atomically, with the
   locked announcement set (success, insufficient balance, unregistered, blocked,
   network failure, invalid transaction).
8. Settlement calculation, payout-account verification and Selcom reconciliation.
