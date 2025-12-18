#!/bin/bash

# Build and start containers
docker-compose up -d --build

# Install PHP dependencies
docker-compose exec app composer install

# Generate application key if needed
docker-compose exec app php artisan key:generate --force

# Run migrations
docker-compose exec app php artisan migrate --force

# Install Node dependencies and build assets
docker-compose exec node npm install
docker-compose exec node npm run build

echo "Application is running on http://localhost:8880"
