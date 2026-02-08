<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use App\Models\Setting;
use Symfony\Component\HttpFoundation\Response;

class CheckFeatureEnabled
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next, string $feature): Response
    {
        $user = $request->user();
        
        // Bypass for Admin and Staff
        if ($user && ($user->role === 'admin' || $user->role === 'staff')) {
            return $next($request);
        }

        $isEnabled = Setting::where('key', $feature)->value('value');

        // If explicitly set to '0' or false, block access.
        // We assume enabled (1) if missing or set to 1.
        if ($isEnabled !== null && ($isEnabled === '0' || $isEnabled === 0 || $isEnabled === false)) {
            if ($request->expectsJson()) {
                return response()->json([
                    'message' => 'This module is currently disabled.',
                    'feature' => $feature
                ], 403);
            }

            return redirect()->route('maintenance');
        }

        return $next($request);
    }
}
