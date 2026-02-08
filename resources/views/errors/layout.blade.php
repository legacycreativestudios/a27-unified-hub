<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('title') - A27 Unified Hub</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;800&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Outfit', sans-serif; }
        .glass {
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            border: 1px solid rgba(255, 255, 255, 0.1);
        }
    </style>
</head>
<body class="bg-[#0f172a] text-white min-h-screen flex items-center justify-center p-6 overflow-hidden relative">
    <!-- Dynamic Background Elements -->
    <div class="absolute -top-24 -left-24 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl opacity-50"></div>
    <div class="absolute -bottom-24 -right-24 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl opacity-50"></div>

    <div class="max-w-md w-full text-center relative z-10">
        <div class="mb-8 flex justify-center relative">
            <div class="relative">
                <span class="text-9xl font-black opacity-5 text-blue-400 select-none">
                    @yield('code')
                </span>
                <div class="absolute inset-0 flex items-center justify-center">
                    @yield('icon')
                </div>
            </div>
        </div>

        <h1 class="text-4xl font-extrabold tracking-tight mb-4 text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
            @yield('title')
        </h1>
        
        <p class="text-lg text-gray-400 mb-10 leading-relaxed">
            @yield('message')
        </p>

        <div class="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/" class="inline-flex items-center justify-center px-8 py-3 rounded-full bg-blue-600 text-white font-semibold shadow-lg shadow-blue-500/20 hover:bg-blue-500 transition-all duration-300">
                Back to Home
            </a>
            <button onclick="window.history.back()" class="inline-flex items-center justify-center px-8 py-3 rounded-full bg-slate-800 text-white font-semibold border border-white/5 hover:bg-slate-700 transition-all duration-300">
                Go Back
            </button>
        </div>

        <div class="mt-16 pt-8 border-t border-white/5">
            <p class="text-xs text-gray-500/60 uppercase tracking-widest">
                A27 Unified Hub System Error
            </p>
        </div>
    </div>
</body>
</html>
