#!/bin/bash
# Webhook Automation Verification - Final Test
# A27 Unified Hub - Production Deployment Script
# Usage: ./deploy.sh
#
# This script performs a zero-downtime deployment of the Laravel application.
# Run from the project root directory.

set -e  # Exit on any error

echo "=========================================="
echo "A27 Unified Hub - Production Deployment"
echo "=========================================="
echo ""

# Configuration
APP_DIR=${DEPLOY_PATH:-"/home/$(whoami)/public_html/a27-unified-hub-laravel"}
BRANCH="main"

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

log_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

log_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

log_error() {
    echo -e "${RED}✗ $1${NC}"
}

# Check if we're in the right directory
if [ ! -f "artisan" ]; then
    log_error "Error: artisan file not found. Please run this script from the Laravel project root."
    exit 1
fi

echo "Starting deployment at $(date)"
echo ""

# 1. Pull latest code
echo "Step 1: Pulling latest code from $BRANCH..."
git pull origin $BRANCH
log_success "Code updated"

# 2. Install/update dependencies (no dev dependencies in production)
echo ""
echo "Step 2: Installing dependencies..."
composer install --no-dev --optimize-autoloader --no-interaction
log_success "Composer dependencies installed"

# 3. Run migrations and seeders
echo ""
echo "Step 3: Running database migrations..."
php artisan migrate --force
log_success "Migrations complete"

echo "Step 3.1: Seeding master data..."
php artisan db:seed --class=JobMasterDataSeeder --force
log_success "Master data seeded"

# 4. Clear and rebuild caches
echo ""
echo "Step 4: Optimizing application..."
php artisan optimize:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan event:cache
log_success "Application optimized"

# 5. Link storage
echo ""
echo "Step 5: Ensuring storage link..."
php artisan storage:link --force 2>/dev/null || log_warning "Storage link already exists"
log_success "Storage linked"

# 6. Restart queue workers
echo ""
echo "Step 6: Restarting queue workers..."
php artisan queue:restart
log_success "Queue restart signal sent"

# If using Supervisor:
if command -v supervisorctl &> /dev/null; then
    sudo supervisorctl restart a27-hub-worker:*
    log_success "Supervisor workers restarted"
fi

# 7. Run security audit
echo ""
echo "Step 7: Security audit..."
composer audit || log_warning "Security vulnerabilities found - please review"

# 8. Check environment
echo ""
echo "Step 8: Verifying production configuration..."
APP_DEBUG=$(php artisan tinker --execute="echo config('app.debug');" 2>/dev/null)
if [ "$APP_DEBUG" = "1" ] || [ "$APP_DEBUG" = "true" ]; then
    log_error "WARNING: APP_DEBUG is enabled! This should be 'false' in production."
else
    log_success "APP_DEBUG is correctly disabled"
fi

# 9. Health check
echo ""
echo "Step 9: Health check..."
php artisan about | head -20
log_success "Application info retrieved"

echo ""
echo "=========================================="
echo -e "${GREEN}Deployment complete!${NC}"
echo "=========================================="
echo "Completed at $(date)"
echo ""
echo "Post-deployment checks:"
echo "  - Monitor logs: tail -f storage/logs/laravel.log"
echo "  - Check queue: php artisan queue:monitor"
echo "  - Test critical endpoints manually"
echo ""
