<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminAccessController extends Controller
{
    public function __construct()
    {
        $this->middleware(function ($request, $next) {
            if (!$request->user() || !$request->user()->isAdmin()) {
                return response()->json(['message' => 'Unauthorized. Admin access required for access control.'], 403);
            }
            return $next($request);
        });
    }

    /**
     * Get role statistics for Access Control page
     */
    public function stats(Request $request): JsonResponse
    {
        // Admin
        $adminTotal = User::where('role', 'admin')->count();
        $adminActive = User::where('role', 'admin')->where('is_active', true)->count();

        // Staff
        $staffTotal = User::where('role', 'staff')->count();
        $staffActive = User::where('role', 'staff')->where('is_active', true)->count();

        // Employer (Company)
        $employerTotal = User::where('role', 'user')->where('account_type', 'company')->count();
        $employerActive = User::where('role', 'user')->where('account_type', 'company')->where('is_active', true)->count();

        // Candidate (Individual)
        $candidateTotal = User::where('role', 'user')->where('account_type', 'individual')->count();
        $candidateActive = User::where('role', 'user')->where('account_type', 'individual')->where('is_active', true)->count();

        return response()->json([
            'admin' => ['total' => $adminTotal, 'active' => $adminActive],
            'staff' => ['total' => $staffTotal, 'active' => $staffActive],
            'employer' => ['total' => $employerTotal, 'active' => $employerActive],
            'candidate' => ['total' => $candidateTotal, 'active' => $candidateActive],
        ]);
    }

    /**
     * Get Access Control Settings
     */
    public function getSettings(Request $request): JsonResponse
    {
        $settings = Setting::where('group', 'access')
            ->orWhere('group', 'security')
            ->get()
            ->map(function ($setting) {
                return [
                    'key' => $setting->key,
                    'value' => $setting->type === 'boolean' ? (bool)$setting->value : $setting->value,
                    'type' => $setting->type,
                    'group' => $setting->group,
                    // If we stored label/desc in DB, return them. Otherwise assume frontend handles definition
                    // Our seeder stored them, so return them.
                    'label' => $setting->label,
                    'description' => $setting->description,
                ];
            });

        return response()->json($settings);
    }

    /**
     * Update an Access Control Setting
     */
    public function updateSetting(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'key' => ['required', 'string', 'exists:settings,key'],
            'value' => ['required'], // value type depends on setting type, typically bool here
        ]);

        $setting = Setting::where('key', $validated['key'])->firstOrFail();
        
        // Basic type casting
        $value = $validated['value'];
        if ($setting->type === 'boolean') {
             $value = filter_var($value, FILTER_VALIDATE_BOOLEAN) ? '1' : '0';
        }

        $setting->update(['value' => $value]);

        return response()->json([
            'message' => 'Setting updated successfully',
            'setting' => [
                'key' => $setting->key,
                'value' => $setting->type === 'boolean' ? (bool)$setting->value : $setting->value,
            ]
        ]);
    }
}
