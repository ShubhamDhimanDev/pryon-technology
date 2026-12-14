# Deploying on the VPS

Next.js serves the site; PHP (php-fpm) serves only `/api/endpoints/*.php` (enquiry form mail).

## 1. Next.js
```bash
cp .env.example .env.production   # NEXT_PUBLIC_SITE_URL=https://<your-domain>
npm ci && npm run build
pm2 start npm --name pryon -- start -- -p 3000
```

## 2. PHP API
```bash
cd api && composer install --no-dev --optimize-autoloader
cp .env.example .env              # fill SMTP_*, LEADS_TO_ADDRESS, SITE_ORIGIN
```

## 3. nginx (inside the server block)
```nginx
# PHP endpoints only
location ~ ^/api/endpoints/[a-z0-9-]+\.php$ {
    root /var/www/pryon;                       # repo root (contains api/)
    include snippets/fastcgi-php.conf;
    fastcgi_pass unix:/run/php/php8.3-fpm.sock; # match your PHP version
}
# Never expose internals
location ~ ^/api/(vendor|config|lib|\.env) { return 404; }

location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

## Local development
```bash
npm run dev:api   # PHP on :8000
npm run dev       # Next on :3000 (proxies /api/* to :8000)
```
