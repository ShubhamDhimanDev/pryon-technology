# Deploying on the VPS

One Node.js app (Next.js) behind nginx, with a MySQL or MariaDB database. PHP is no longer used.

## 1. Database

```sql
CREATE DATABASE pryon CHARACTER SET utf8mb4;
CREATE USER 'pryon'@'localhost' IDENTIFIED BY 'a-long-random-password';
GRANT ALL PRIVILEGES ON pryon.* TO 'pryon'@'localhost';
```

## 2. App

Needs Node.js 20.9 or newer.

```bash
cp .env.example .env.production   # set NEXT_PUBLIC_SITE_URL, DATABASE_URL, APP_SECRET
npm ci
npm run db:migrate
npm run admin:create -- you@example.com "Your Name"
npm run build
pm2 start npm --name pryon -- start -- -p 3000
```

Run one instance only: cached pages live in the app's memory and uploads on its disk.

To update: `git pull && npm ci && npm run db:migrate && npm run build && pm2 restart pryon`.

## 3. nginx (inside the server block)

```nginx
client_max_body_size 10m;                      # blog image uploads

location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;   # used to limit spam and password guessing
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

HTTPS is required: the admin sign-in cookie is only sent over a secure connection.

If this server ran the earlier version, remove the old `location` blocks for `/api/endpoints/*.php`.

## 4. After going live

- To let Claude post for you, follow [MCP.md](MCP.md). If a firewall sits in front of the site, allow Anthropic's addresses (see there).
- Sign in at `/admin`, fill in **Email settings** and send a test.
- Submit the website form once and check the lead and the email arrive.
- Add `https://<your-domain>/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

## 5. Back up

- The database: `mysqldump --single-transaction pryon > pryon.sql`
- Uploaded images: `storage/uploads/` (or `UPLOAD_DIR`)
- `.env.production`. Without the same `APP_SECRET` the saved SMTP password cannot be read.

## Local development

See [ADMIN.md](ADMIN.md).
