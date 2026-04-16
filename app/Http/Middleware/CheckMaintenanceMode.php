<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckMaintenanceMode
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // 1. Check if maintenance mode is enabled in the database (Cached for 60s to reduce socket usage)
        $isEnabled = \Illuminate\Support\Facades\Cache::remember('maintenance_mode', 60, function () {
            $maintenance = Setting::where('key', 'maintenance_mode')->first();

            return $maintenance ? (bool) $maintenance->value : false;
        });

        if ($isEnabled) {
            // Priority 1: User already resolved by previous middleware
            $user = $request->user();

            // Priority 2: Try resolving via Sanctum if not already set (for global middleware scenarios)
            if (! $user) {
                try {
                    $user = auth('sanctum')->user();
                } catch (\Exception $e) {
                    $user = null;
                }
            }

            // 2. Allow Admins to bypass maintenance mode
            if ($user && method_exists($user, 'isAdmin') && $user->isAdmin()) {
                return $next($request);
            }

            // 3. Define allowed public routes (whitelist)
            $allowedPaths = [
                'api/public/maintenance-status',
                'api/login',
                'api/logout',
                'api/user', // Need user info to check admin status
            ];

            foreach ($allowedPaths as $path) {
                if ($request->is($path)) {
                    return $next($request);
                }
            }

            // 4. Enforce restrictions
            // Restriction A: Block ALL dashboard access
            if ($request->is('api/dashboard*') || $request->is('api/admin*') || $request->is('api/staff*')) {
                return $this->maintenanceResponse();
            }

            // Restriction B: Block ALL non-GET requests (Data entry/Mutation)
            if (! $request->isMethod('GET')) {
                return $this->maintenanceResponse();
            }
        }

        return $next($request);
    }

    /**
     * Return a standardized maintenance response
     */
    private function maintenanceResponse()
    {
        return response()->json([
            'message' => 'System is currently under maintenance. Please try again later.',
            'maintenance' => true,
        ], 503);
    }
}
