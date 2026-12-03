#!/bin/sh
# Install the host nginx site for a domain and proxy it to the Fathom
# container on 127.0.0.1:3030.
#
# Usage: sudo ./deploy/setup-nginx.sh example.com [email]

set -eu

DOMAIN="${1:-}"
EMAIL="${2:-}"
PORT=3030
WEBROOT=/var/www/certbot

if [ "$(id -u)" -ne 0 ]; then
    echo "Run as root: sudo $0 example.com [email]" >&2
    exit 1
fi

if [ -z "$DOMAIN" ]; then
    echo "Usage: sudo $0 example.com [email]" >&2
    exit 1
fi

if ! command -v nginx >/dev/null 2>&1; then
    echo "nginx is not installed on this host." >&2
    exit 1
fi

if [ -d /etc/nginx/sites-available ]; then
    SITE=/etc/nginx/sites-available/fathom
    LINK=/etc/nginx/sites-enabled/fathom
else
    SITE=/etc/nginx/conf.d/fathom.conf
    LINK=""
fi

mkdir -p "$WEBROOT"

write_http() {
    cat > "$SITE" <<EOF
server {
    listen 80;
    server_name ${DOMAIN};

    location /.well-known/acme-challenge/ {
        root ${WEBROOT};
    }

    location / {
        proxy_pass http://127.0.0.1:${PORT};
        proxy_set_header Host \$host;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF
}

write_https() {
    cat > "$SITE" <<EOF
server {
    listen 80;
    server_name ${DOMAIN};

    location /.well-known/acme-challenge/ {
        root ${WEBROOT};
    }

    location / {
        return 301 https://\$host\$request_uri;
    }
}

server {
    listen 443 ssl;
    server_name ${DOMAIN};

    ssl_certificate     /etc/letsencrypt/live/${DOMAIN}/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/${DOMAIN}/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:${PORT};
        proxy_set_header Host \$host;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF
}

reload_nginx() {
    nginx -t
    if command -v systemctl >/dev/null 2>&1; then
        systemctl reload nginx
    else
        nginx -s reload
    fi
}

write_http

if [ -n "$LINK" ]; then
    ln -sfn "$SITE" "$LINK"
fi

reload_nginx

if [ ! -f "/etc/letsencrypt/live/${DOMAIN}/fullchain.pem" ]; then
    if ! command -v certbot >/dev/null 2>&1; then
        echo "HTTP proxy for ${DOMAIN} is on port ${PORT}. Install certbot and run this script again for HTTPS." >&2
        exit 0
    fi
    if [ -n "$EMAIL" ]; then
        certbot certonly --webroot -w "$WEBROOT" -d "$DOMAIN" \
            --non-interactive --agree-tos -m "$EMAIL" --keep-until-expiring
    else
        certbot certonly --webroot -w "$WEBROOT" -d "$DOMAIN" \
            --non-interactive --agree-tos --register-unsafely-without-email --keep-until-expiring
    fi
fi

write_https
reload_nginx

echo "https://${DOMAIN} proxies to 127.0.0.1:${PORT}"
