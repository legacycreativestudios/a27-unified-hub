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
            'auth_config'
        ];

        $settings = \App\Models\Setting::whereIn('key', $keys)->get();
        
        return response()->json([
            'settings' => $settings
        ])->header('Cache-Control', 'no-cache, no-store, must-revalidate');
    }

    /**
     * Get maintenance status for the frontend
     */
    public function maintenanceStatus(): JsonResponse
    {
        $maintenanceMode = \Illuminate\Support\Facades\Cache::remember('maintenance_mode', 60, function () {
            $setting = Setting::where('key', 'maintenance_mode')->first();
            return $setting ? (bool)$setting->value : false;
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
        $registrationEnabled = Setting::where('key', 'enable_registration')->value('value');
        
        // Strict check: if it exists and is '0' or 0 or false, it's disabled. Default is enabled (null = enabled or 1).
        $isRegistrationEnabled = ($registrationEnabled === null || (string)$registrationEnabled === '1');

        $versionPath = storage_path('installed.json');
        $version = '1.0.0';
        if (file_exists($versionPath)) {
            $versionData = json_decode(file_get_contents($versionPath), true);
            $version = $versionData['version'] ?? '1.0.0';
        }

        return response()->json([
            'site_name' => Setting::getValue('site_name', 'A27 Unified Hub'),
            'site_logo_light' => Setting::getValue('site_logo_light'),
            'site_logo_dark' => Setting::getValue('site_logo_dark'),
            'site_favicon' => Setting::getValue('site_favicon'),
            'nav_config' => Setting::getValue('nav_config'),
            'footer_config' => Setting::getValue('footer_config'),
            'registration_enabled' => $isRegistrationEnabled,
            'max_file_size' => Setting::getValue('max_file_size', 10240),
            'allowed_file_types' => Setting::getValue('allowed_file_types', 'image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document'),
            'app_version' => $version,
        ])->header('Cache-Control', 'no-cache, no-store, must-revalidate');
    }
}
