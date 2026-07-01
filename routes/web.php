<?php

use App\Http\Controllers\SitemapController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| This file contains the web routes for the application. The SPA React
| application handles all routing on the frontend.
|
*/

// XML Sitemap — must be before the SPA catch-all
Route::get('/sitemap.xml', [SitemapController::class, 'index']);

// Media Thumbnail Route (Public)
Route::get('/media/{media}/thumbnail', [\App\Http\Controllers\Api\MediaController::class, 'thumbnail']);

// Catch-all route for SPA - React Router handles all frontend routes
// SeoMiddleware injects server-side meta tags for crawlers
Route::get('/{any?}', function () {
    return view('app');
})->where('any', '^(?!api|sanctum|sitemap\.xml).*$')
    ->middleware(\App\Http\Middleware\SeoMiddleware::class);
