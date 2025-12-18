FROM node:20-alpine

# Install PHP and required extensions for Wayfinder
RUN apk add --no-cache \
    php \
    php-cli \
    php-common \
    php-curl \
    php-mbstring \
    php-xml \
    php-tokenizer \
    php-openssl \
    php-pdo \
    php-pdo_mysql \
    php-fileinfo \
    php-json \
    php-phar \
    php-session \
    composer

WORKDIR /var/www/html
