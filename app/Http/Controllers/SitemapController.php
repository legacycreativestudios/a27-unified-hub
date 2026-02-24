<?php

namespace App\Http\Controllers;

use App\Models\JobListing;
use App\Models\Property;
use Illuminate\Http\Response;

class SitemapController extends Controller
{
    public function index(): Response
    {
        $urls = collect();

        // Static pages
        $staticPages = [
            ['loc' => '/',                          'priority' => '1.0',  'changefreq' => 'weekly'],
            ['loc' => '/about',                     'priority' => '0.8',  'changefreq' => 'monthly'],
            ['loc' => '/contact',                   'priority' => '0.8',  'changefreq' => 'monthly'],
            ['loc' => '/jobs',                      'priority' => '0.9',  'changefreq' => 'daily'],
            ['loc' => '/services/recruitment',      'priority' => '0.9',  'changefreq' => 'weekly'],
            ['loc' => '/services/real-estate',      'priority' => '0.9',  'changefreq' => 'weekly'],
            ['loc' => '/services/cleaning',         'priority' => '0.9',  'changefreq' => 'weekly'],
            ['loc' => '/services/interior-design',  'priority' => '0.9',  'changefreq' => 'weekly'],
            ['loc' => '/services/ecommerce',        'priority' => '0.5',  'changefreq' => 'monthly'],
            ['loc' => '/real-estate/properties',    'priority' => '0.9',  'changefreq' => 'daily'],
            ['loc' => '/help',                      'priority' => '0.6',  'changefreq' => 'monthly'],
            ['loc' => '/privacy',                   'priority' => '0.3',  'changefreq' => 'yearly'],
            ['loc' => '/terms',                     'priority' => '0.3',  'changefreq' => 'yearly'],
            ['loc' => '/cookies',                   'priority' => '0.3',  'changefreq' => 'yearly'],
        ];

        foreach ($staticPages as $page) {
            $urls->push($page);
        }

        // Dynamic job pages
        $jobs = JobListing::where('status', 'active')
            ->select('slug', 'updated_at')
            ->orderBy('updated_at', 'desc')
            ->get();

        foreach ($jobs as $job) {
            $urls->push([
                'loc'        => "/jobs/{$job->slug}",
                'lastmod'    => $job->updated_at->toW3cString(),
                'priority'   => '0.7',
                'changefreq' => 'weekly',
            ]);
        }

        // Dynamic property pages
        $properties = Property::where('status', 'available')
            ->select('slug', 'updated_at')
            ->orderBy('updated_at', 'desc')
            ->get();

        foreach ($properties as $property) {
            $urls->push([
                'loc'        => "/real-estate/properties/{$property->slug}",
                'lastmod'    => $property->updated_at->toW3cString(),
                'priority'   => '0.7',
                'changefreq' => 'weekly',
            ]);
        }

        $siteUrl = config('app.url', 'https://www.a27globalservices.com');

        $xml  = '<?xml version="1.0" encoding="UTF-8"?>' . PHP_EOL;
        $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . PHP_EOL;

        foreach ($urls as $url) {
            $xml .= '  <url>' . PHP_EOL;
            $xml .= '    <loc>' . htmlspecialchars($siteUrl . $url['loc']) . '</loc>' . PHP_EOL;

            if (isset($url['lastmod'])) {
                $xml .= '    <lastmod>' . $url['lastmod'] . '</lastmod>' . PHP_EOL;
            }

            $xml .= '    <changefreq>' . $url['changefreq'] . '</changefreq>' . PHP_EOL;
            $xml .= '    <priority>' . $url['priority'] . '</priority>' . PHP_EOL;
            $xml .= '  </url>' . PHP_EOL;
        }

        $xml .= '</urlset>';

        return response($xml, 200, [
            'Content-Type' => 'application/xml',
        ]);
    }
}
