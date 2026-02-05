<?php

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

// Catch-all route for SPA - React Router handles all frontend routes
Route::get('/{any?}', function () {
    return view('app');
})->where('any', '^(?!api|sanctum).*$');
