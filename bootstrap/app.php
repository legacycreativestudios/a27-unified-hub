<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->statefulApi();
        $middleware->append([
            \App\Http\Middleware\SeoMiddleware::class,
            \App\Http\Middleware\TrackPageViewMiddleware::class,
        ]);
        $middleware->api(append: [
            \App\Http\Middleware\CheckMaintenanceMode::class,
            \App\Http\Middleware\SecurityHeadersMiddleware::class,
        ]);
        $middleware->alias([
            'admin' => \App\Http\Middleware\EnsureUserIsAdmin::class,
            'admin_or_staff' => \App\Http\Middleware\EnsureUserIsAdminOrStaff::class,
            'honeypot' => \App\Http\Middleware\HoneypotMiddleware::class,
            'feature' => \App\Http\Middleware\CheckFeatureEnabled::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Standard exception handling
    })->create();
