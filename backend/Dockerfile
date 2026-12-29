# Core PHP 8.2 + Apache Container for Render Free Tier & Docker Deployment
# Build from repository root: docker build -f backend/Dockerfile -t maha-lakshmi-api .

FROM php:8.2-apache

# Install system libraries, SSL CA certificates, and PHP extensions (PDO MySQL + GD WebP/JPEG/PNG)
RUN apt-get update && apt-get install -y --no-install-recommends \
        ca-certificates \
        libfreetype6-dev \
        libjpeg62-turbo-dev \
        libpng-dev \
        libwebp-dev \
    && docker-php-ext-configure gd --with-freetype --with-jpeg --with-webp \
    && docker-php-ext-install -j"$(nproc)" pdo_mysql gd \
    && a2enmod rewrite headers \
    && rm -rf /var/lib/apt/lists/*

# Configure Apache DocumentRoot -> /var/www/html/public
ENV APACHE_DOCUMENT_ROOT=/var/www/html/public
RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf \
    && sed -ri -e 's!/var/www/!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf \
    && printf '<Directory /var/www/html/public>\n    Options -Indexes +FollowSymLinks\n    AllowOverride All\n    Require all granted\n</Directory>\n' > /etc/apache2/conf-available/mldf-public.conf \
    && a2enconf mldf-public

# Copy backend API and database installer scripts
COPY backend/ /var/www/html/
COPY database/ /var/www/database/

# Prepare writable upload directories and startup script (strip CRLF for Windows compatibility)
RUN mkdir -p /var/www/html/uploads/products /var/www/html/uploads/categories /var/www/html/uploads/testimonials /var/www/html/uploads/banners /var/www/html/uploads/settings \
    && chown -R www-data:www-data /var/www/html/uploads \
    && cp /var/www/html/start-render.sh /usr/local/bin/start-render.sh \
    && sed -i 's/\r$//' /usr/local/bin/start-render.sh \
    && chmod +x /usr/local/bin/start-render.sh

EXPOSE 80
CMD ["/usr/local/bin/start-render.sh"]
