<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class AdminDesignController extends Controller
{
    /**
     * Get visual design sections.
     */
    public function index()
    {
        $keys = ['nav_config', 'footer_config', 'heroes_config', 'sliders_config', 'services_config', 'auth_config']; // Added auth_config
        $settings = Setting::whereIn('key', $keys)->get()->keyBy('key');

        return response()->json([
            'nav_config' => $settings->has('nav_config') ? json_decode($settings['nav_config']->value, true) : null,
            'footer_config' => $settings->has('footer_config') ? json_decode($settings['footer_config']->value, true) : null,
            'heroes_config' => $settings->has('heroes_config') ? json_decode($settings['heroes_config']->value, true) : null,
            'sliders_config' => $settings->has('sliders_config') ? json_decode($settings['sliders_config']->value, true) : null,
            'services_config' => $settings->has('services_config') ? json_decode($settings['services_config']->value, true) : null,
            'auth_config' => $settings->has('auth_config') ? json_decode($settings['auth_config']->value, true) : null, // Added auth_config
        ]);
    }

    /**
     * Update a specific design section.
     */
    public function update(Request $request)
    {
        $request->validate([
            'key' => 'required|string|in:nav_config,footer_config,heroes_config,sliders_config,services_config,auth_config', // Added auth_config
            'value' => 'required|array',
        ]);

        $setting = Setting::updateOrCreate(
            ['key' => $request->key],
            [
                'value' => json_encode($request->value),
                'type' => 'json',
                'group' => 'design',
                'label' => ucfirst(str_replace('_', ' ', $request->key)),
            ]
        );

        Cache::forget('public_settings');

        return response()->json([
            'message' => 'Design configuration updated successfully',
            'setting' => $setting,
        ]);
    }
}
