<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    {{-- Primary SEO Meta Tags (populated by SeoMiddleware) --}}
    <title>{{ $seo_title ?? $site_name ?? config('app.name', 'A27 Global Services') }}</title>
    <meta name="description" content="{{ $seo_description ?? $site_description ?? 'One platform for recruitment, real estate, cleaning, and interior design services.' }}">
    @if(!empty($seo_keywords))
    <meta name="keywords" content="{{ $seo_keywords }}">
    @endif
    @if(!empty($seo_canonical))
    <link rel="canonical" href="{{ $seo_canonical }}">
    @endif

    {{-- Open Graph --}}
    <meta property="og:title" content="{{ $seo_title ?? config('app.name', 'A27 Global Services') }}">
    <meta property="og:description" content="{{ $seo_description ?? 'One platform for recruitment, real estate, cleaning, and interior design services.' }}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="A27 Global Services">
    <meta property="og:url" content="{{ $seo_canonical ?? url('/') }}">

    {{-- Twitter Card --}}
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{{ $seo_title ?? config('app.name', 'A27 Global Services') }}">
    <meta name="twitter:description" content="{{ $seo_description ?? 'One platform for recruitment, real estate, cleaning, and interior design services.' }}">

    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.bunny.net">

    <link rel="icon" href="{{ $site_favicon ?? '/favicon.ico' }}">
    @viteReactRefresh
    @vite(['resources/js/main.tsx'])

    {{-- Google Analytics (GA4) — only if measurement ID is configured --}}
    @if(!empty($ga_measurement_id))
    <script async src="https://www.googletagmanager.com/gtag/js?id={{ $ga_measurement_id }}"></script>
    <script>
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '{{ $ga_measurement_id }}');
    </script>
    @endif
</head>
<body class="antialiased">
    <div id="root"></div>
</body>
</html>
