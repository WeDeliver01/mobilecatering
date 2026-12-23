# Deploying MOSSANNAH to catertrailers.co.za

This deploys the app as-is, keeping the embedded PGlite database (data lives as files on the
VPS disk, at `/var/www/mossannah/data`). Because PGlite is an embedded single-file database,
**run exactly one instance of the app** (no PM2 cluster mode, no multiple systemd instances).
If you outgrow that later, see the README's "Hosting later" section for the Postgres swap.

## 0. Prerequisites on the VPS

- Node.js 18.18+ (20 or 22 recommended), npm
- nginx already installed and serving other sites
- certbot (`sudo apt install certbot python3-certbot-nginx`) for TLS
- DNS: an A (and AAAA if you use IPv6) record for `catertrailers.co.za` pointing at the VPS,
  plus a matching record for `www.catertrailers.co.za` if you want that to work too

## 1. Create a dedicated user and directory

```bash
sudo useradd -r -m -d /var/www/mossannah -s /usr/sbin/nologin mossannah
sudo mkdir -p /var/www/mossannah
sudo chown mossannah:mossannah /var/www/mossannah
```

## 2. Get the code onto the VPS

```bash
sudo -u mossannah git clone <this-repo-url> /var/www/mossannah
cd /var/www/mossannah
sudo -u mossannah npm ci
```

Do not build yet: `NEXT_PUBLIC_SITE_URL` is baked in at build time, so `.env` comes first.

(Re-deploys later: back up `data/`, then `git pull`, `npm ci`, `npm run build` and
`sudo systemctl restart mossannah`.)

## 3. Configure environment

```bash
sudo -u mossannah cp .env.example .env
sudo -u mossannah nano .env
```

Set at minimum:

```
PGLITE_DIR=./data/pg
ADMIN_PASSWORD=<a strong password for /admin>
SESSION_SECRET=<a long random secret>
NEXT_PUBLIC_SITE_URL=https://catertrailers.co.za
```

Generate secrets with `openssl rand -hex 32`. Without `ADMIN_PASSWORD` and `SESSION_SECRET` set,
`/admin` refuses to serve anything (fails closed). `NEXT_PUBLIC_SITE_URL` is used to build links
in emails and payment gateway return/webhook URLs, so it must be the real public domain.

Everything below is optional and the app degrades gracefully without it (manual EFT, with no
email, still works end to end):

```
# Email (Brevo SMTP or any SMTP provider): quotes/bookings/payments email both customer and admin
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=<your Brevo SMTP login>
SMTP_PASSWORD=<your Brevo SMTP key>
EMAIL_FROM=bookings@yourdomain.co.za

# BobPay (primary payment gateway): webhook: /api/payments/webhook/bobpay
BOBPAY_API_KEY=<your BobPay API key or JWT>
BOBPAY_ENV=production
BOBPAY_WEBHOOK_SECRET=<your BobPay webhook secret>

# Yoco (secondary payment gateway): webhook: /api/payments/webhook/yoco
YOCO_SECRET_KEY=<your Yoco secret key>
YOCO_WEBHOOK_SECRET=<your Yoco webhook signing secret, starts "whsec_">
```

Manual EFT needs no env vars: bank details come from Admin > Settings > Business details, and an
admin marks a payment paid by hand from Admin > Bookings once a transfer clears.

Then build:

```bash
sudo -u mossannah npm run build
```

## 4. Seed the database (first run only)

```bash
cd /var/www/mossannah
sudo -u mossannah npm run db:seed
```

## 5. Install the systemd service

```bash
sudo cp deploy/mossannah.service /etc/systemd/system/mossannah.service
sudo systemctl daemon-reload
sudo systemctl enable --now mossannah
sudo systemctl status mossannah
```

The app listens on `127.0.0.1:3001` (not exposed publicly, nginx is the only way in).

## 6. Install the nginx site and get TLS

```bash
sudo cp deploy/catertrailers.co.za.conf /etc/nginx/sites-available/catertrailers.co.za.conf
sudo ln -s /etc/nginx/sites-available/catertrailers.co.za.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d catertrailers.co.za -d www.catertrailers.co.za
```

Certbot rewrites the server block to add the HTTPS listener and redirect; `nginx -t` again
afterwards if you want to double check.

## 7. Verify

```bash
curl -I https://catertrailers.co.za
journalctl -u mossannah -f
```

Open `https://catertrailers.co.za` in a browser and confirm the booking page loads, and
`https://catertrailers.co.za/admin` loads the dashboard.

## Notes / things to decide before going live

- **Admin auth**: `/admin` is gated by a single shared password (`ADMIN_PASSWORD`) and a signed
  session cookie. Good enough for one or two trusted staff; if you need per-user accounts or
  stronger auth later, see the README's "Hosting later" section.
- **Backups**: `data/pg` is the entire database. Add it to whatever backup job already covers
  this VPS (e.g. a nightly tar + off-box copy).
- **Logs**: `journalctl -u mossannah` is the only log sink right now, nothing ships to an
  external log service.
