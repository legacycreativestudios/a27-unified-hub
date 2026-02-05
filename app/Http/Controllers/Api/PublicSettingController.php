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
            'services_config'
        ];

        $settings = \App\Models\Setting::whereIn('key', $keys)->get();
        
        return response()->json([
            'settings' => $settings
        ]);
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
        $registrationEnabled = Setting::where('key', 'security.public_registration')->value('value');
        
        // Strict check: if it exists and is '0' or 0 or false, it's disabled. Default is enabled (null = enabled or 1).
        $isRegistrationEnabled = ($registrationEnabled === null || $registrationEnabled === '1' || $registrationEnabled == 1);

        return response()->json([
            'site_name' => Setting::getValue('site_name', 'A27 Unified Hub'),
            'site_logo_light' => Setting::getValue('site_logo_light'),
            'site_logo_dark' => Setting::getValue('site_logo_dark'),
            'site_favicon' => Setting::getValue('site_favicon'),
            'nav_config' => Setting::getValue('nav_config'),
            'footer_config' => Setting::getValue('footer_config'),
            'registration_enabled' => $isRegistrationEnabled,
        ])->header('Cache-Control', 'no-cache, no-store, must-revalidate');
    }
}
