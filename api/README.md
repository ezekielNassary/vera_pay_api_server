# VeraPay API

Payment network backend for VeraPay: one wallet network connecting customers
(NFC cards) and businesses (SoundBox devices), with merchant settlement through
Selcom.

This service is part of the `verapay` monorepo — deployment (PM2, nginx, TLS) is
documented in [`../README.md`](../README.md). This file covers the API itself.

## Stack

- Node.js 20–22 LTS (tested on v22.23.5)
- Express 4
- MySQL 8 (`mysql2/promise`, connection pool)
- dotenv, helmet, cors, morgan

## Quick start

```bash
cd api
cp .env.example .env      # then set DB_* values
npm install --include=dev
npm run dev               # nodemon, auto-restart (port 3100)
# or: npm start
```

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

## Health endpoints

| Endpoint | Purpose | Behaviour |
| --- | --- | --- |
| `GET /health` | Liveness | Always `200` while the process serves HTTP; never touches MySQL |
| `GET /health/live` | Alias of liveness | Same as above |
| `GET /health/ready` | Readiness | `200` when MySQL answers, `503` when it does not |
| `GET /health/detailed` | Diagnostics | Readiness plus PID, Node version, memory and DB latency |

```json
{
  "status": "ok",
  "service": "VeraPay",
  "version": "0.1.0",
  "environment": "production",
  "uptimeSeconds": 4,
  "timestamp": "2026-12-09T06:51:18.634Z",
  "checks": { "database": { "status": "up", "latencyMs": 17.77 } }
}
```

Probe `/health` for liveness and `/health/ready` for traffic, so a database
outage drains traffic without restarting a healthy process.

## Other endpoints

| Endpoint | Purpose |
| --- | --- |
| `GET /` | Status dashboard (HTML, polls `/health/ready` every 5s) |
| `GET /status.js` | Dashboard script |
| `GET /api/v1/status` | Service banner as JSON |
| `GET /api/v1` | API root; feature routers mount here |

The dashboard's script lives in `src/public/status.js` rather than inline because
helmet's CSP (`script-src 'self'`) blocks inline scripts — an inline version
silently sits on "Checking status…" forever.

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
api/
├── src/
│   ├── index.js              # listen, ready signal, graceful shutdown
│   ├── app.js                # express wiring: security, parsing, routes, errors
│   ├── config/index.js       # env loading + validation
│   ├── db/pool.js            # lazy mysql2 pool, ping(), query(), close()
│   ├── routes/health.js      # health endpoints
│   ├── public/               # status dashboard (index.html + status.js)
│   ├── middleware/error.js   # not-found + central error handler
│   └── utils/                # logger, ApiError
├── scripts/health-check.js   # npm run health
├── .env                      # secrets, gitignored, never committed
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
