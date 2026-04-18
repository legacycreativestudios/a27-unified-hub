<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Symfony\Component\HttpFoundation\Response;

/**
 * Injects SEO meta-tag variables into the Blade view so crawlers
 * receive meaningful defaults even before React hydrates.
 *
 * Fully database-driven: reads ALL seo_* settings, matches by the
 * stored `path` field inside each JSON value.  When admins add new
 * pages from the UI, they take effect automatically.
 */
class SeoMiddleware
{
    /** Site-wide fallback when no DB entry matches the request path. */
    private array $globalDefault = [
        'title' => 'A27 Global Services',
        'description' => 'One platform for recruitment, real estate, cleaning, and interior design services.',
        'keywords' => '',
        'og_image' => '',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        $path = '/'.ltrim($request->path(), '/');
        $seo = $this->resolve($path);

        view()->share('seo_title', $seo['title'] ?? '');
        view()->share('seo_description', $seo['description'] ?? '');
        view()->share('seo_keywords', $seo['keywords'] ?? '');
        view()->share('seo_canonical', url($path));
        view()->share('seo_og_image', $seo['og_image'] ?? '');

        // GA4 measurement ID
        $gaId = Cache::remember('ga_measurement_id', 3600, function () {
            $setting = Setting::where('key', 'ga_measurement_id')->first();

            return $setting?->value ?: '';
        });
        view()->share('ga_measurement_id', $gaId);

        return $next($request);
    }

    /**
     * Load all SEO entries from DB (cached 1 hour) and find the best
     * match for the current path.  Supports exact and prefix matching.
     */
    private function resolve(string $path): array
    {
        $entries = Cache::remember('seo_all_entries', 3600, function () {
            try {
                // Return empty if table doesn't exist yet (prevents 500 on first deployment)
                if (!\Illuminate\Support\Facades\Schema::hasTable('settings')) {
                    return [];
                }

                return Setting::where('group', 'seo')
                    ->get()
                    ->map(function ($s) {
                        $data = json_decode($s->value, true);

                        return is_array($data) ? $data : null;
                    })
                    ->filter()
                    ->values()
                    ->toArray();
            } catch (\Exception $e) {
                return [];
            }
        });

        // Normalise the request path
        $normPath = rtrim($path, '/') ?: '/';

        // Exact match first, then prefix match (longest wins)
        $bestMatch = null;
        $bestLength = 0;

        foreach ($entries as $entry) {
            $entryPath = rtrim($entry['path'] ?? '', '/') ?: '/';

            if ($entryPath === $normPath) {
                return $entry; // exact hit
            }

            // Prefix match (e.g. /services/real-estate matches for /services/real-estate/anything)
            if (str_starts_with($normPath, $entryPath) && strlen($entryPath) > $bestLength) {
                $bestMatch = $entry;
                $bestLength = strlen($entryPath);
            }
        }

        return $bestMatch ?? $this->globalDefault;
    }
}
