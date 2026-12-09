# A27 Unified Hub

A full-stack recruitment, talent, and operations platform built with **Laravel 12** and **React 18** (TypeScript, Vite, Tailwind CSS, and Radix UI).

---

## Features

- **Authentication & Security:** Token-based authentication via Laravel Sanctum, OTP registration verification, password reset, rate limiting, and honeypot protection.
- **Recruitment & Job Board:** Public and personalized job listings, categories, industries, saved jobs, job invitations, and recommendations.
- **Applications & Interviews:** End-to-end job application tracking and interview scheduling/management.
- **Profiles & Resumes:** User profile management, resume handling, and PDF export powered by `barryvdh/laravel-dompdf`.
- **Operations & Admin:** Dashboards for recruitment and general operations, staff management, invoicing, notifications, feature flags, and system/SEO settings.
- **SPA + Server-Side SEO:** React Router single-page application served via Laravel with `SeoMiddleware` meta tag injection for crawlers and dynamic `/sitemap.xml` generation.

---

## Tech Stack

### Backend
- **PHP** `^8.2`
- **Laravel** `^12.0`
- **Laravel Sanctum** `^4.2` (API authentication)
- **barryvdh/laravel-dompdf** `^3.1` (PDF generation)
- **mews/purifier** `^3.4` (HTML sanitization)
- **Database:** SQLite (default in `.env.example`), MySQL/PostgreSQL supported

### Frontend
- **React** `^18.3` & **TypeScript** `^5.8`
- **Vite** `^5.4` with `laravel-vite-plugin`
- **Tailwind CSS** `^3.4` & **Radix UI** primitives (shadcn/ui)
- **TanStack React Query** `^5.83` & **Axios**
- **React Router** `^6.30`
- **React Hook Form** & **Zod**
- **Tiptap** (rich text editor), **Recharts** (charts), **Framer Motion** (animations), **dnd-kit** (drag and drop)

---

## Prerequisites

- **PHP** >= 8.2
- **Composer**
- **Node.js** >= 18 & **npm**

---

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd a27-unified-hub-main
```

### 2. Quick Setup

You can use the built-in Composer setup script to install dependencies, copy `.env.example` to `.env`, generate the app key, run migrations, and build frontend assets:

```bash
composer run setup
```

### Manual Setup (Alternative)

```bash
# Install PHP dependencies
composer install

# Configure environment
cp .env.example .env
php artisan key:generate

# Create SQLite database (if using SQLite) and run migrations
touch database/database.sqlite
php artisan migrate

# Install Node dependencies and build assets
npm install
npm run build
```

---

## Development

Start the Laravel server, queue listener, log tailer (`pail`), and Vite dev server concurrently:

```bash
composer run dev
```

Or run the backend and frontend servers separately:

```bash
# Terminal 1: Laravel API & web server
php artisan serve

# Terminal 2: Vite dev server
npm run dev
```

---

## Testing & Linting

```bash
# Run backend PHPUnit tests
composer run test
# or
php artisan test

# Run frontend ESLint
npm run lint
```

---

## Project Structure

```text
├── app/                # Laravel application (Controllers, Models, Middleware, etc.)
├── config/             # Laravel configuration files
├── database/           # Migrations, factories, and seeders
├── public/             # Publicly served assets
├── resources/          # Frontend source (React/TypeScript) and Blade entry view
├── routes/
│   ├── api.php         # REST API routes
│   └── web.php         # Sitemap, media thumbnails, and SPA catch-all route
├── tests/              # PHPUnit feature and unit tests
├── composer.json       # PHP dependencies & Composer scripts
├── package.json        # Node dependencies & Vite scripts
└── vite.config.ts      # Vite configuration
```

---

## License

This project is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
