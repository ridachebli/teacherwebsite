# Teacher Mariam: tutoring website

Live at https://ilearn-lb.com

- `frontend/`: React website (Vite). The built files are in `frontend/dist`.
- `backend/`: Laravel API, served on the same domain under `/api`.

Never put passwords in this file. They belong in `backend/.env`, which Git ignores.

## Requirements

Apache 2.4 (modules `rewrite`, `ssl`, `headers`, `proxy_fcgi`), PHP 8.4 FPM with `pdo_mysql`,
MySQL 8, Node 22, Composer and Certbot. The domain and its `www` name must point to the server.

## Installation

The project is in `/var/www/html/teacherwebsite`. Run the commands as root.

### 1. Protect the files and enable the HTTP site

Do this before creating `.env`: the server's default Apache site serves everything in `/var/www/html`.
Create `/etc/apache2/sites-available/ilearn-lb.com.conf` (see [Apache files](#apache-files)), then:

```bash
a2ensite ilearn-lb.com
apache2ctl configtest && systemctl reload apache2
```

### 2. Build the frontend

```bash
cd /var/www/html/teacherwebsite/frontend
echo 'VITE_API_URL=/' > .env.production   # the API is on the same domain
npm ci
npm test
npm run build
```

### 3. Create the database

In MySQL, as an administrator:

```sql
CREATE DATABASE teacherwebsite CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'teacherwebsite'@'localhost' IDENTIFIED BY '<strong password>';
GRANT ALL PRIVILEGES ON teacherwebsite.* TO 'teacherwebsite'@'localhost';
```

### 4. Set up the backend

```bash
cd /var/www/html/teacherwebsite/backend
cp .env.example .env
chown root:www-data .env && chmod 640 .env
```

Set these values in `.env`:

```ini
APP_NAME="Teacher Mariam"
APP_ENV=production
APP_DEBUG=false
APP_URL=https://ilearn-lb.com
LOG_STACK=daily
LOG_LEVEL=warning
FRONTEND_URL=https://ilearn-lb.com
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=teacherwebsite
DB_USERNAME=teacherwebsite
DB_PASSWORD="<strong password>"
```

Then:

```bash
COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --optimize-autoloader
php artisan key:generate --force          # first installation only
chown -R www-data:www-data storage bootstrap/cache database
sudo -u www-data php artisan migrate --force
sudo -u www-data php artisan db:seed --class=ContentSeeder --force
sudo -u www-data php artisan config:cache
sudo -u www-data php artisan route:cache
sudo -u www-data php artisan event:cache
```

Do not use `php artisan optimize`: it fails because this project has no `resources/views` folder.

### 5. Enable HTTPS

```bash
certbot certonly --webroot -w /var/www/html/teacherwebsite/frontend/dist \
  -d ilearn-lb.com -d www.ilearn-lb.com --cert-name ilearn-lb.com \
  --deploy-hook "systemctl reload apache2"
```

Create `/etc/apache2/sites-available/ilearn-lb.com-le-ssl.conf` (see [Apache files](#apache-files)), then:

```bash
a2ensite ilearn-lb.com-le-ssl
apache2ctl configtest && systemctl reload apache2
```

The certificate renews automatically. To test renewal:

```bash
certbot renew --cert-name ilearn-lb.com --dry-run --no-random-sleep-on-renew
```

### 6. Create the teacher (admin) login

This asks for a password of at least 10 characters and does not store it in `.env`:

```bash
cd /var/www/html/teacherwebsite/backend
read -rsp "Password: " ADMIN_PASSWORD; echo
export ADMIN_PASSWORD ADMIN_EMAIL=admin@ilearn-lb.com APP_CONFIG_CACHE=/tmp/no-cache.php
sudo --preserve-env=ADMIN_PASSWORD,ADMIN_EMAIL,APP_CONFIG_CACHE -u www-data php artisan app:create-admin
unset ADMIN_PASSWORD ADMIN_EMAIL APP_CONFIG_CACHE
```

To change the password later, run the same commands with `--reset` after `app:create-admin`.
Log in at https://ilearn-lb.com/login; the dashboard is at https://ilearn-lb.com/admin.

## Updating the site

```bash
cd /var/www/html/teacherwebsite/frontend
npm ci && npm run build

cd ../backend
COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --optimize-autoloader
sudo -u www-data php artisan migrate --force
sudo -u www-data php artisan config:cache
sudo -u www-data php artisan route:cache
sudo -u www-data php artisan event:cache
```

- After changing `backend/.env`, run `config:cache` again, or the change has no effect.
- After changing `backend/database/content/site-content.json`, run
  `sudo -u www-data php artisan db:seed --class=ContentSeeder --force`.

## Checks and logs

```bash
curl -I https://ilearn-lb.com/up               # API health: expect 200
curl -I https://ilearn-lb.com/api/v1/content   # site content: expect 200
```

- Laravel: `backend/storage/logs/`
- Apache: `/var/log/apache2/ilearn-lb.com-error.log` and `ilearn-lb.com-access.log`

## Apache files

### `ilearn-lb.com.conf`

```apache
# Never serve this project's sources, .env or database through any vhost
<Directory /var/www/html/teacherwebsite>
    AllowOverride None
    Require all denied
</Directory>

<VirtualHost *:80>
    ServerName ilearn-lb.com
    ServerAlias www.ilearn-lb.com
    DocumentRoot /var/www/html/teacherwebsite/frontend/dist

    <Directory /var/www/html/teacherwebsite/frontend/dist>
        Options -Indexes +FollowSymLinks
        Require all granted
    </Directory>

    ErrorLog ${APACHE_LOG_DIR}/ilearn-lb.com-error.log
    CustomLog ${APACHE_LOG_DIR}/ilearn-lb.com-access.log combined

    RewriteEngine On
    RewriteCond %{REQUEST_URI} !^/\.well-known/acme-challenge/
    RewriteRule ^ https://ilearn-lb.com%{REQUEST_URI} [END,NE,R=301]
</VirtualHost>
```

### `ilearn-lb.com-le-ssl.conf`

```apache
<VirtualHost *:443>
    ServerName ilearn-lb.com
    ServerAlias www.ilearn-lb.com
    DocumentRoot /var/www/html/teacherwebsite/frontend/dist

    RewriteEngine On
    RewriteCond %{HTTP_HOST} ^www\. [NC]
    RewriteRule ^ https://ilearn-lb.com%{REQUEST_URI} [END,NE,R=301]

    # Laravel API on the same address as the pages
    Alias /index.php /var/www/html/teacherwebsite/backend/public/index.php
    RewriteRule ^/(api(/.*)?|up)$ /index.php [PT,L]

    # The app trusts proxy headers; there is no proxy here, so drop forged ones
    RequestHeader unset X-Forwarded-For
    RequestHeader unset X-Forwarded-Host
    RequestHeader unset X-Forwarded-Proto
    RequestHeader unset X-Forwarded-Port
    RequestHeader unset X-Forwarded-Prefix
    RequestHeader unset Forwarded

    <Directory /var/www/html/teacherwebsite/backend/public>
        Options -Indexes
        Require all granted
        CGIPassAuth On
        <FilesMatch "\.php$">
            SetHandler "proxy:unix:/run/php/php8.4-fpm.sock|fcgi://localhost"
        </FilesMatch>
    </Directory>

    # React app: unknown paths go to index.html
    <Directory /var/www/html/teacherwebsite/frontend/dist>
        Options -Indexes +FollowSymLinks
        Require all granted
        FallbackResource /index.html
    </Directory>
    <LocationMatch "^/assets/">
        Header set Cache-Control "public, max-age=31536000, immutable"
    </LocationMatch>

    ErrorLog ${APACHE_LOG_DIR}/ilearn-lb.com-error.log
    CustomLog ${APACHE_LOG_DIR}/ilearn-lb.com-access.log combined

    SSLCertificateFile /etc/letsencrypt/live/ilearn-lb.com/fullchain.pem
    SSLCertificateKeyFile /etc/letsencrypt/live/ilearn-lb.com/privkey.pem
    Include /etc/letsencrypt/options-ssl-apache.conf
</VirtualHost>
```
