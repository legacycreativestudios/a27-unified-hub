<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class HoneypotMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // If the hidden 'hp_field' is filled, it's likely a bot
        if ($request->filled('hp_field')) {
            \Illuminate\Support\Facades\Log::warning('Honeypot triggered for IP: ' . $request->ip(), [
                'url' => $request->fullUrl(),
                'data' => $request->except(['password', 'password_confirmation']),
            ]);

            return response()->json([
                'message' => 'Suspicious activity detected. Please try again or contact support.'
            ], 403);
        }

        return $next($request);
    }
}
