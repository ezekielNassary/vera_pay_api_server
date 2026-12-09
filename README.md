# VeraPay

One payments network connecting customers and businesses: NFC wallet cards,
SoundBox terminals, merchant settlement through Selcom.

Four services, one repository, one PM2 file:

| Path | What it is | Port | Public host |
| --- | --- | --- | --- |
| `api/` | Express + MySQL API (wallets, devices, cards, settlements) | 3100 | `api.verapay.co.tz` |
| `web/` | Marketing site — Vite + React + TypeScript | 3101 | `verapay.co.tz` |
| `merchant/` | Merchant portal — login + dashboard (demo data) | 3102 | `merchant.verapay.co.tz` |
| `admin/` | Admin portal — login + platform dashboard (demo data) | 3103 | `admin.verapay.co.tz` |
| `scripts/static-server.cjs` | One static server used by all three front-ends | — | — |
| `ecosystem.config.cjs` | PM2 definition for all four processes | — | — |
| `deploy/nginx.verapay.conf` | nginx server blocks for all four hostnames | — | — |

`api/` has its own [README](api/README.md) covering endpoints, health contracts
and database setup. This file is about the repo, the front-ends and deployment.

## Local development

```bash
# one-time: root deps (express/compression for the static server) + each app
npm install
npm --prefix api ci --include=dev
npm --prefix web ci --include=dev
npm --prefix merchant ci --include=dev
npm --prefix admin ci --include=dev

cp api/.env.example api/.env        # set DB_* (see api/README.md)

npm --prefix api run dev            # http://127.0.0.1:3100
npm --prefix web run dev            # http://127.0.0.1:5173
npm --prefix merchant run dev       # http://127.0.0.1:5174
npm --prefix admin run dev          # http://127.0.0.1:5175
```

To see the portals exactly as the VPS serves them (built assets, SPA fallback,
one process per app):

```bash
npm run build                       # web + merchant + admin
npm --prefix merchant start         # http://127.0.0.1:3102
npm --prefix admin start            # http://127.0.0.1:3103
```

`web/.env.production` holds the public API URL used by the footer status pill.
`npm --prefix web run build:local` bakes in `http://127.0.0.1:3100` instead; the
pill hides itself entirely when `VITE_API_BASE_URL` is unset.

## Portals

Both portals share the same shell, auth provider, API client and stylesheet —
deliberately, so a fix lands in one place and is copied to the other.

```
merchant/src/                     admin/src/
├── App.tsx            routes      ├── App.tsx            routes
├── auth/
│   ├── AuthContext.tsx            ├── auth/              (identical file)
│   └── ProtectedRoute.tsx         │
├── components/
│   ├── AppShell.tsx               ├── components/        (identical files)
│   ├── DataTable.tsx              │
│   └── Ui.tsx                     │
├── lib/
│   ├── api.ts         fetch wrap  ├── lib/               (identical files)
│   ├── format.ts      TZS/date    │
│   └── mock.ts        demo data   └── lib/mock.ts        (per portal)
└── pages/                         └── pages/             (per portal)
```

**Authentication is demo-only.** `AuthContext` accepts any email and any password
of 4+ characters, stores a `verapay.session` object in `localStorage` and guards
routes client-side. `signIn` is annotated with exactly what to replace it with
once the API has a login endpoint — keep the `Session` shape and nothing else
needs to change. The session lives per origin, so the merchant and admin logins
are independent.

What is wired with dummy data today: merchant overview, transactions (search +
status filter), settlements, device list; admin overview, merchants, devices,
transactions, settlements, plus "needs attention". Sections that exist in the nav
but have no screen render a `Placeholder` listing what belongs there.

## Adding a new portal

1. `cp -R merchant newapp`, then change `package.json` name, `vite.config.ts`
   port, `.env.production` (`VITE_APP_ROLE`, `VITE_APP_NAME`, `VITE_MERCHANT_ID`).
2. Replace `src/lib/mock.ts`, `src/App.tsx` and `src/pages/*` — the shell, auth,
   formatters and API client carry over unchanged.
3. Add an app block to `ecosystem.config.cjs` (`cwd`, `PORT`, `APP_NAME`,
   `script: scripts/static-server.cjs`).
4. Add an nginx server block (copy an existing one, change `server_name` and
   `proxy_pass`) and extend the certbot command with the new hostname.
5. Build it in the deploy step: add `npm --prefix newapp ci --include=dev &&
   npm --prefix newapp run build` to the update command.

Ports are allocated 3101/3102/3103… — pick the next free one and keep the table
above in sync.

## Deploy on a VPS

Target: Ubuntu, Node 20/22 LTS, MySQL 8, nginx, PM2.

```bash
sudo npm install -g pm2
sudo mkdir -p /var/www && sudo chown -R "$USER":"$USER" /var/www
git clone git@github.com:ezekielNassary/vera_pay_api_server.git /var/www/verapay
cd /var/www/verapay

# Root: deps for scripts/static-server.cjs
npm ci --omit=dev

# API: production deps + secrets
npm --prefix api ci --omit=dev
cp api/.env.example api/.env && nano api/.env && chmod 600 api/.env

# Front-ends: build needs dev deps, the build lands in each app's dist/
npm --prefix web ci --include=dev && npm --prefix web run build
npm --prefix merchant ci --include=dev && npm --prefix merchant run build
npm --prefix admin ci --include=dev && npm --prefix admin run build

mkdir -p logs
pm2 start ecosystem.config.cjs --env production
pm2 save
pm2 startup systemd -u "$USER" --hp "$HOME"    # run the sudo command it prints
```

Then nginx and TLS:

```bash
sudo cp deploy/nginx.verapay.conf /etc/nginx/sites-available/verapay
sudo ln -sf /etc/nginx/sites-available/verapay /etc/nginx/sites-enabled/verapay
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx --redirect -d verapay.co.tz -d www.verapay.co.tz \
  -d api.verapay.co.tz -d merchant.verapay.co.tz -d admin.verapay.co.tz
```

The shipped config is **HTTP-only on purpose**. nginx aborts `nginx -t` with
`no "ssl_certificate" is defined for the "listen ... ssl" directive` if you add
443 blocks before a certificate exists, and certbot cannot run while the config
is failing — a deadlock. So: deploy port 80 blocks, `nginx -t`, reload, then let
`certbot --nginx` add the TLS blocks and the HTTP→HTTPS redirect in place.

After certbot has rewritten `/etc/nginx/sites-available/verapay`, do not copy the
repo file over it again — that would delete the certificate lines. Edit
`/etc/nginx/sites-available/verapay` directly from then on, so adding a hostname
means appending a server block and re-running certbot with the extra `-d`.

DNS before certbot, or it fails validation:

| Type | Name | Value |
| --- | --- | --- |
| A | `@` (verapay.co.tz) | VPS IPv4 |
| A | `www` | VPS IPv4 |
| A | `api` | VPS IPv4 |
| A | `merchant` | VPS IPv4 |
| A | `admin` | VPS IPv4 |

If the domain is `verapay.co.tz`, the registrar's nameservers must point at the
DNS provider you are editing, and only one A record per name may answer.

### Updating a deployment

```bash
cd /var/www/verapay
git pull

npm ci --omit=dev
npm --prefix api ci --omit=dev
npm --prefix web ci --include=dev && npm --prefix web run build
npm --prefix merchant ci --include=dev && npm --prefix merchant run build
npm --prefix admin ci --include=dev && npm --prefix admin run build

pm2 reload ecosystem.config.cjs --env production && pm2 save
```

`pm2 reload verapay-merchant` on its own only restarts the process — it keeps
serving the old `dist/`. Always rebuild before reloading a portal.

**Never run `pm2 delete all` on a shared VPS.** It removes every process in the
PM2 daemon, including unrelated projects hosted on the same box. To re-register a
single app whose `script` path changed, scope the delete:

```bash
pm2 delete verapay-web                  # one app only
pm2 start ecosystem.config.cjs --env production
pm2 save
```

### Checks

```bash
pm2 ls                                   # four apps online, restart counts stable
curl -s localhost:3100/health/ready      # {"status":"ok", database up}
curl -s localhost:3101/health            # {"service":"verapay-web"}
curl -s localhost:3102/health            # {"service":"verapay-merchant"}
curl -s localhost:3103/health            # {"service":"verapay-admin"}
curl -sI https://merchant.verapay.co.tz | head -3
```

### Why these settings

- **Only nginx is public.** Ports 3100–3103 bind loopback, so TLS, redirects and
  body limits are configured in one place.
- **One static server for three front-ends.** `/health`, SPA fallback, immutable
  caching for `/assets/` and `no-cache` for `index.html` cannot drift between them.
  It resolves `express` from the repo root, which is why the root has deps.
- **Fork mode, one instance each.** No shared cache yet, so background work
  (Selcom webhook crediting, settlement runs) must have a single owner.
  `wait_ready` means a reload only routes traffic once the new process signals.
- **`kill_timeout` 10s** matches the graceful shutdown in every server, so a
  reload drains in-flight requests instead of cutting them.

### Common failures

| Symptom | Cause |
| --- | --- |
| `502 Bad Gateway` | Process down or on the wrong port: `pm2 ls`, `pm2 logs verapay-admin` |
| Portal loads, old content | `dist/` not rebuilt before `pm2 reload verapay-*` |
| `EADDRINUSE` on start | A stray process still holds the port: `ss -lntp \| grep -E '310[0-3]'` |
| `MODULE_NOT_FOUND: express` | Root `npm ci` was skipped — the static server resolves deps from the repo root |
| certbot: challenge failed | DNS not pointing at this server, or port 80 blocked by the firewall |
| `no "ssl_certificate" is defined for the "listen ... ssl"` | The config has 443 blocks before a certificate exists — deploy the HTTP-only file, `nginx -t`, then `certbot --nginx --redirect` |
| `protocol options redefined for 0.0.0.0:443` | A second `listen 443` block changes options (ssl/http2) — usually a leftover default site; remove `sites-enabled/default` |
| `verapay.co.tz` shows nginx default page | `sites-enabled/default` still present, or the symlink is missing |
| API `503` on `/health/ready` | MySQL down or credentials wrong: check `api/.env` and `mysql -u verapay -p verapay_db` |
| Footer pill says API unreachable | `api.verapay.co.tz` not live yet, or CORS blocked by a proxy stripping headers |
| Portal login loops back to `/login` | `localStorage` disabled, or the session was written under a different origin/hostname |

Repo name note: the project started as the API alone, so the GitHub repo is
`vera_pay_api_server` while it now holds four services. Renaming it on GitHub is
safe — GitHub keeps redirects for the old path, but update the remote on any
existing clone.
