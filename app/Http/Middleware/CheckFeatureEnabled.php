<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Closure;
use Illuminate\Http\Request;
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
        $user = $request->user() ?: auth('sanctum')->user();

        // Bypass for Admin and Staff - As confirmed by the user
        if ($user && ($user->role === 'admin' || $user->role === 'staff')) {
            return $next($request);
        }

        $featureService = app(\App\Services\FeatureService::class);
        $isEnabled = $featureService->isEnabled($feature);

        if (!$isEnabled) {
            if ($request->expectsJson()) {
                return response()->json([
                    'status' => 'maintenance',
                    'message' => 'This module is temporarily undergoing maintenance.',
                    'feature' => $feature,
                    'maintenance_msg' => 'We are fine-tuning this feature to serve you better. Please check back later.',
                ], 403);
            }

            return redirect()->route('maintenance', ['module' => $feature]);
        }

        return $next($request);
    }
}
