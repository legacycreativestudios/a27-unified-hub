<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;

class PublicSettingController extends Controller
{
    /**
     * Get public branding settings
     */
    public function index()
    {
        $keys = [
            'site_name',
            'site_logo_light',
            'site_logo_dark',
            'site_favicon',
            'support_email',
            'nav_config',
            'footer_config',
            'heroes_config',
            'sliders_config',
            'services_config',
            'enable_recruitment',
            'enable_cleaning',
            'enable_real_estate',
            'enable_interior_design',
            'enable_finance',
            'enable_ecommerce',
            'auth_config',
        ];

        $settings = \App\Models\Setting::whereIn('key', $keys)->get();

        return response()->json([
            'settings' => $settings,
        ])->header('Cache-Control', 'no-cache, no-store, must-revalidate');
    }

    /**
     * Get maintenance status for the frontend
     */
    public function maintenanceStatus(): JsonResponse
    {
        $maintenanceMode = \Illuminate\Support\Facades\Cache::remember('maintenance_mode', 60, function () {
            $setting = Setting::where('key', 'maintenance_mode')->first();

            return $setting ? (bool) $setting->value : false;
        });

        return response()->json([
            'maintenance_mode' => $maintenanceMode,
            'timestamp' => now()->toIso8601String(),
        ]);
    }

    /**
     * Get public configuration settings
     */
    public function getPublicConfig(): JsonResponse
    {
        $keys = [
            'site_name',
            'site_logo_light',
            'site_logo_dark',
            'site_favicon',
            'nav_config',
            'footer_config',
            'enable_registration',
            'max_file_size',
            'allowed_file_types',
        ];

        $settings = Setting::whereIn('key', $keys)->get()->pluck('value', 'key');

        $registrationEnabled = $settings->get('enable_registration');
        // Strict check: if it exists and is '0' or 0 or false, it's disabled. Default is enabled (null = enabled or 1).
        $isRegistrationEnabled = ($registrationEnabled === null || (string) $registrationEnabled === '1');

        $versionPath = storage_path('installed.json');
        $version = '1.0.0';
        if (file_exists($versionPath)) {
            $versionData = json_decode(file_get_contents($versionPath), true);
            $version = $versionData['version'] ?? '1.0.0';
        }

        return response()->json([
            'site_name' => $settings->get('site_name', 'A27 Unified Hub'),
            'site_logo_light' => $settings->get('site_logo_light'),
            'site_logo_dark' => $settings->get('site_logo_dark'),
            'site_favicon' => $settings->get('site_favicon'),
            'nav_config' => $settings->get('nav_config'),
            'footer_config' => $settings->get('footer_config'),
            'registration_enabled' => $isRegistrationEnabled,
            'max_file_size' => $settings->get('max_file_size', 10240),
            'allowed_file_types' => $settings->get('allowed_file_types', 'image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document'),
            'app_version' => $version,
        ])->header('Cache-Control', 'no-cache, no-store, must-revalidate');
    }

    /**
     * Get all SEO settings for the frontend
     */
    public function seoSettings(): JsonResponse
    {
        $settings = \Illuminate\Support\Facades\Cache::remember('public_seo_settings', 3600, function () {
            return Setting::where('group', 'seo')
                ->get()
                ->mapWithKeys(function ($setting) {
                    return [$setting->key => json_decode($setting->value, true)];
                });
        });

        return response()->json($settings)
            ->header('Cache-Control', 'public, max-age=3600');
    }
}
