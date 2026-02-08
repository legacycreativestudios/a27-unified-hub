<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <title>{{ $site_name ?? config('app.name', 'A27 Unified Hub') }}</title>
    <meta name="description" content="{{ $site_description ?? 'One platform for recruitment, real estate, cleaning, and interior design services.' }}">

    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.bunny.net">

    <link rel="icon" href="{{ $site_favicon ?? '/favicon.ico' }}">
    @viteReactRefresh
    @vite(['resources/js/main.tsx'])
</head>
<body class="antialiased">
    <div id="root"></div>
</body>
</html>
