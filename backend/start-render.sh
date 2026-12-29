#!/bin/bash
set -e

PORT_TO_USE="${PORT:-80}"

# Dynamically bind Apache to Render's $PORT
sed -ri "s/Listen 80/Listen ${PORT_TO_USE}/g" /etc/apache2/ports.conf
sed -ri "s/:80>/:${PORT_TO_USE}>/g" /etc/apache2/sites-available/000-default.conf

# Optional one-time idempotent DB setup when AUTO_INIT_DB=true
if [ "${AUTO_INIT_DB:-false}" = "true" ] && [ -n "${DB_HOST:-}" ]; then
  echo "[Boot] Checking MySQL database initialization..."
  php /var/www/database/setup.php --if-empty || echo "[Warn] DB auto-init skipped or deferred."
fi

exec apache2-foreground
