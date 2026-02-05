<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <title>{{ config('app.name', 'A27 Unified Hub') }}</title>
    <meta name="description" content="One platform for recruitment, real estate, cleaning, and interior design services.">

    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.bunny.net">

    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    @viteReactRefresh
    @vite(['resources/js/main.tsx'])
</head>
<body class="antialiased">
    <div id="root"></div>
</body>
</html>
