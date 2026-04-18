<?php

namespace App\Http\Middleware;

use App\Models\PageView;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Records page views for analytics.
 *
 * Only tracks GET requests to public pages.
 * Excludes API calls, static assets, admin/dashboard routes,
 * and known bot user agents.
 * Logging is done after the response is sent to avoid latency.
 */
class TrackPageViewMiddleware
{
    /** Route prefixes to skip. */
    private array $excludePrefixes = [
        'api/',
        'sanctum/',
        'dashboard/',
        'admin/',
        'login',
        'register',
        'forgot-password',
        'reset-password',
        'sitemap.xml',
    ];

    /** Substrings in user-agent that indicate bots. */
    private array $botPatterns = [
        'bot', 'crawl', 'spider', 'slurp', 'mediapartners',
        'facebookexternalhit', 'linkedinbot', 'twitterbot',
        'whatsapp', 'telegrambot', 'pingdom', 'uptimerobot',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        // Only track GET requests that returned HTML (not API JSON)
        if (! $request->isMethod('GET')) {
            return $response;
        }

        $path = '/'.ltrim($request->path(), '/');

        // Skip excluded paths
        foreach ($this->excludePrefixes as $prefix) {
            if (str_starts_with(ltrim($path, '/'), $prefix)) {
                return $response;
            }
        }

        // Skip static assets
        if (preg_match('/\.(js|css|png|jpg|jpeg|gif|svg|ico|woff2?|ttf|eot|map)$/i', $path)) {
            return $response;
        }

        // Skip bots
        $ua = strtolower($request->userAgent() ?? '');
        foreach ($this->botPatterns as $pattern) {
            if (str_contains($ua, $pattern)) {
                return $response;
            }
        }

        // Record asynchronously (after response is sent)
        try {
            app()->terminating(function () use ($request, $path, $ua) {
                // Ensure table exists to prevent errors during first deployment
                if (!\Illuminate\Support\Facades\Schema::hasTable('page_views')) {
                    return;
                }

                PageView::create([
                    'path' => $path,
                    'ip_hash' => hash('sha256', $request->ip().config('app.key')),
                    'user_agent' => substr($request->userAgent() ?? '', 0, 500),
                    'referrer' => substr($request->header('referer', '') ?? '', 0, 500),
                    'device_type' => $this->detectDevice($ua),
                    'created_at' => now(),
                ]);
            });
        } catch (\Throwable) {
            // Silently fail — analytics should never break the site
        }

        return $response;
    }

    private function detectDevice(string $ua): string
    {
        if (preg_match('/mobile|android|iphone|ipod/i', $ua)) {
            return 'mobile';
        }
        if (preg_match('/tablet|ipad/i', $ua)) {
            return 'tablet';
        }

        return 'desktop';
    }
}
