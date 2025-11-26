# Base stage with PHP extensions
FROM php:8.3-fpm-alpine AS base

# Install system dependencies
RUN apk add --no-cache \
    postgresql-dev \
    icu-dev \
    libzip-dev \
    zip \
    unzip \
    git \
    curl

# Install PHP extensions
RUN docker-php-ext-install \
    pdo \
    pdo_pgsql \
    intl \
    opcache \
    zip

# Install Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/api

# Development stage - hot reload, host volume mount
FROM base AS dev

# Disable opcache for dev (better for hot reload)
RUN rm -f /usr/local/etc/php/conf.d/docker-php-ext-opcache.ini

# Create dev php.ini
RUN echo "opcache.enable=0" >> /usr/local/etc/php/conf.d/dev.ini && \
    echo "opcache.validate_timestamps=1" >> /usr/local/etc/php/conf.d/dev.ini && \
    echo "realpath_cache_size=0" >> /usr/local/etc/php/conf.d/dev.ini

# Set permissions for var directory
RUN mkdir -p var && chown -R www-data:www-data var

EXPOSE 9000

CMD ["php-fpm"]

# Production stage
FROM base AS prod

# Copy composer files
COPY composer.json composer.lock ./

# Install dependencies
RUN composer install --no-scripts --no-autoloader --prefer-dist --no-dev

# Copy application code
COPY . .

# Generate optimized autoloader
RUN composer dump-autoload --optimize --classmap-authoritative

# Enable opcache for production
RUN echo "opcache.enable=1" >> /usr/local/etc/php/conf.d/prod.ini && \
    echo "opcache.memory_consumption=256" >> /usr/local/etc/php/conf.d/prod.ini && \
    echo "opcache.max_accelerated_files=20000" >> /usr/local/etc/php/conf.d/prod.ini && \
    echo "opcache.validate_timestamps=0" >> /usr/local/etc/php/conf.d/prod.ini

# Set permissions
RUN mkdir -p var && chown -R www-data:www-data var

EXPOSE 9000

CMD ["php-fpm"]
