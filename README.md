# VeraPay

One payments network connecting customers and businesses: NFC wallet cards,
SoundBox terminals, merchant settlement through Selcom.

Two services, one repository, one PM2 file:

| Path | What it is | Local port | Public host |
| --- | --- | --- | --- |
| `api/` | Express + MySQL API (wallets, devices, cards, settlements) | 3100 | `api.verapay.co.tz` |
| `web/` | Vite + React + TypeScript marketing site | 3101 | `verapay.co.tz` |
| `ecosystem.config.cjs` | PM2 definition for both processes | — | — |
| `deploy/nginx.verapay.conf` | nginx server blocks for both hostnames | — | — |

`api/` has its own [README](api/README.md) covering endpoints, health contracts
and database setup. This file is about the repo and deployment.

## Local development

```bash
# API
npm --prefix api ci --include=dev
cp api/.env.example api/.env           # set DB_* (see api/README.md)
npm --prefix api run dev               # http://127.0.0.1:3100

# Site
npm --prefix web ci --include=dev
npm --prefix web run dev               # http://127.0.0.1:5173 (Vite dev server)

# Site, production build served the way the VPS serves it
npm --prefix web run build
npm --prefix web run start             # http://127.0.0.1:3101
```

`web/.env.production` is committed and holds the public API URL used by the footer
status pill. To preview against a local API instead, build with an override:

```bash
npm --prefix web run build:local       # bakes in http://127.0.0.1:3100
```

The pill is hidden entirely when `VITE_API_BASE_URL` is unset.

## Site structure

Single page, no router, no CSS framework:

- `src/App.tsx` — section order
- `src/components/` — Header, Hero, CapabilityStrip, HowItWorks, Audiences,
  Security, Contact, Footer, ApiStatus, Icons
- `src/styles.css` — design tokens, layout, motion (`prefers-reduced-motion` respected)
- `server.cjs` — static file server with SPA fallback, cache headers, `/health`

Contact links use `VITE_CONTACT_EMAIL` from `web/.env.production` — replace the
placeholder address there before going live.

## Deploy on a VPS

Target: Ubuntu, Node 20/22 LTS, MySQL 8, nginx, PM2.

```bash
sudo npm install -g pm2
sudo mkdir -p /var/www && sudo chown -R "$USER":"$USER" /var/www
git clone git@github.com:ezekielNassary/vera_pay_api_server.git /var/www/verapay
cd /var/www/verapay

# API: production deps + secrets
npm --prefix api ci --omit=dev
cp api/.env.example api/.env && nano api/.env && chmod 600 api/.env

# Site: build needs dev deps, so install them, build, then run from dist
npm --prefix web ci --include=dev
npm --prefix web run build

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
sudo certbot --nginx --redirect -d verapay.co.tz -d www.verapay.co.tz -d api.verapay.co.tz
```

The shipped config is **HTTP-only on purpose**. nginx aborts `nginx -t` with
`no "ssl_certificate" is defined for the "listen ... ssl" directive` if you add
443 blocks before a certificate exists, and certbot cannot run while the config
is failing — a deadlock. So: deploy port 80 blocks, `nginx -t`, reload, then let
`certbot --nginx` add the TLS blocks and the HTTP→HTTPS redirect in place.

After certbot has rewritten `/etc/nginx/sites-available/verapay`, do not copy the
repo file over it again — that would delete the certificate lines. Edit
`/etc/nginx/sites-available/verapay` directly from then on, and treat the repo
copy as the starting point for a fresh server.

DNS before certbot, or it fails validation:

| Type | Name | Value |
| --- | --- | --- |
| A | `@` (verapay.co.tz) | VPS IPv4 |
| A | `www` | VPS IPv4 |
| A | `api` | VPS IPv4 |

If the domain is `verapay.co.tz`, the registrar's nameservers must point at the
DNS provider you are editing, and only one A record per name may answer.

### Updating a deployment

```bash
cd /var/www/verapay
git pull
npm --prefix api ci --omit=dev
npm --prefix web ci --include=dev && npm --prefix web run build
pm2 reload ecosystem.config.cjs --env production && pm2 save
```

`pm2 reload verapay-web` on its own only restarts the process — it keeps serving
the old `dist/`. Always rebuild before reloading the site.

### Checks

```bash
pm2 ls                                   # both online, restart counts stable
curl -s localhost:3100/health/ready      # {"status":"ok", database up}
curl -s localhost:3101/health            # {"service":"verapay-web"}
curl -sI https://verapay.co.tz | head -3 # 200 from nginx
curl -s https://api.verapay.co.tz/api/v1/status
```

### Why these settings

- **Ports 3100/3101 stay on loopback.** nginx is the only public entry point, so
  TLS, redirects and body limits are configured in one place.
- **Fork mode, one instance each.** No shared cache yet, so background work
  (Selcom webhook crediting, settlement runs) must have a single owner.
  `wait_ready` means a reload only routes traffic once the new process signals.
- **`kill_timeout` 10s** matches the graceful shutdown in both servers, so a
  reload drains in-flight requests instead of cutting them.
- **Marketing site served by Node, not nginx's `root`.** One PM2 file, one deploy
  path, SPA fallback and cache headers in version control.

### Common failures

| Symptom | Cause |
| --- | --- |
| `502 Bad Gateway` | Process down or on the wrong port: `pm2 ls`, `pm2 logs verapay-web` |
| Site loads, old content | `dist/` not rebuilt before `pm2 reload verapay-web` |
| `EADDRINUSE` on start | A stray process still holds 3100/3101: `ss -lntp \| grep -E '310[01]'` |
| certbot: challenge failed | DNS not pointing at this server, or port 80 blocked by the firewall |
| `no "ssl_certificate" is defined for the "listen ... ssl"` | The config has 443 blocks before a certificate exists — deploy the HTTP-only file, `nginx -t`, then `certbot --nginx --redirect` |
| `protocol options redefined for 0.0.0.0:443` | A second `listen 443` block changes options (ssl/http2) — usually a leftover default site; remove `sites-enabled/default` |
| `verapay.co.tz` shows nginx default page | `sites-enabled/default` still present, or the symlink is missing |
| API `503` on `/health/ready` | MySQL down or credentials wrong: check `api/.env` and `mysql -u verapay -p verapay_db` |
| Footer pill says API unreachable | `api.verapay.co.tz` not live yet, or CORS blocked by a proxy stripping headers |

Repo name note: the project started as the API alone, so the GitHub repo is
`vera_pay_api_server` while it now holds both services. Renaming it on GitHub is
safe — GitHub keeps redirects for the old path, but update the remote on any
existing clone.
