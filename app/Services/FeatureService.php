<?php
/*
 * Copyright (c) 2026. A27 Global Services. All rights reserved.
 */

namespace App\Services;

use App\Models\Setting;
use Illuminate\Support\Facades\Cache;

class FeatureService
{
    /**
     * Check if a specific platform module/feature is enabled.
     *
     * @param string $feature The setting key (e.g., 'enable_recruitment')
     * @param bool $default Default value if setting is missing
     * @return bool
     */
    public function isEnabled(string $feature, bool $default = true): bool
    {
        // Finance is always enabled per business logic
        if ($feature === 'enable_finance') {
            return true;
        }

        return Cache::remember("feature_enabled_{$feature}", 3600, function () use ($feature, $default) {
            $setting = Setting::where('key', $feature)->first();

            if (!$setting) {
                return $default;
            }

            $value = $setting->value;

            // Handle various "truthy" and "falsy" values from the DB
            if ($value === '0' || $value === 0 || $value === false || $value === 'false') {
                return false;
            }

            if ($value === '1' || $value === 1 || $value === true || $value === 'true') {
                return true;
            }

            return (bool) $value;
        });
    }

    /**
     * Get all feature flags as a key-value pair.
     *
     * @return array
     */
    public function getAllFeatures(): array
    {
        return Cache::remember('platform_features_all', 3600, function () {
            $features = Setting::where('group', 'features')->get();
            $result = [];

            foreach ($features as $feature) {
                $value = $feature->value;
                $isEnabled = !($value === '0' || $value === 0 || $value === false || $value === 'false');
                $result[$feature->key] = $isEnabled;
            }

            // Always add finance as true
            $result['enable_finance'] = true;

            return $result;
        });
    }

    /**
     * Clear the feature flag cache.
     */
    public function clearCache(): void
    {
        Cache::forget('platform_features_all');
        // Note: Individual feature caches are harder to clear without a pattern,
        // but since we usually update via Admin controller, we can clear the whole cache or use tags.
    }
}
