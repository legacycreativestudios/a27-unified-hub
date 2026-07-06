<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\RecruitmentSetting;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class SettingController extends Controller
{
    /**
     * Get settings by group or all if no group specified
     */
    public function index(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        $group = $request->query('group');

        $settings = collect();

        // If specific group requested
        if ($group) {
            if (in_array($group, ['general', 'system', 'features', 'email', 'seo'])) {
                $settings = Setting::where('group', $group)->get();
            } elseif (in_array($group, ['vetting', 'discovery'])) {
                $settings = RecruitmentSetting::where('group', $group)->get();
            } else {
                // Fallback or custom groups
                $core = Setting::where('group', $group)->get();
                $recruitment = RecruitmentSetting::where('group', $group)->get();
                $settings = $core->merge($recruitment);
            }
        } else {
            // Fetch ALL settings from both tables
            // Use concat instead of merge to avoid overwriting settings with overlapping IDs
            $settings = Setting::all()->concat(RecruitmentSetting::all());
        }

        return response()->json([
            'settings' => $settings,
        ]);
    }

    /**
     * Update settings (Bulk)
     */
    public function update(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        $inputs = $request->validate([
            'settings' => 'required|array',
            'settings.*.key' => 'required|string',
            'settings.*.value' => 'nullable',
        ]);

        foreach ($inputs['settings'] as $item) {
            // Determine which model to use based on key or simply try primary Setting first
            // Note: RecruitmentSetting might be deprecated or specialized.
            // For now, we update in whatever table the key exists.

            $existsInCore = Setting::where('key', $item['key'])->exists();
            $existsInRecruitment = RecruitmentSetting::where('key', $item['key'])->exists();

            if ($existsInCore) {
                Setting::where('key', $item['key'])->update(['value' => $item['value']]);
            } elseif ($existsInRecruitment) {
                RecruitmentSetting::where('key', $item['key'])->update(['value' => $item['value']]);
            } else {
                Setting::create([
                    'key' => $item['key'],
                    'value' => $item['value'],
                    'type' => 'string',
                    'group' => 'email',
                ]);
            }

            // Global side effects
            if ($item['key'] === 'maintenance_mode') {
                \Illuminate\Support\Facades\Cache::forget('maintenance_mode');
            }

            // Bust SEO caches when any seo_* key is updated
            if (str_starts_with($item['key'], 'seo_')) {
                \Illuminate\Support\Facades\Cache::forget("seo_settings_{$item['key']}");
                \Illuminate\Support\Facades\Cache::forget('public_seo_settings');
            }
        }

        // Bust global settings cache
        \Illuminate\Support\Facades\Cache::forget('system_settings_config');

        return response()->json([
            'message' => 'Settings updated successfully',
            'settings' => Setting::all()->merge(RecruitmentSetting::all()),
        ]);
    }

    /**
     * Upload Site Logo or Favicon
     */
    public function uploadAsset(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        $request->validate([
            'type' => 'required|in:logo_light,logo_dark,favicon',
            'file' => 'required|image|mimes:jpeg,png,jpg,gif,svg,ico|max:2048',
        ]);

        $type = $request->input('type');
        $file = $request->file('file');

        $filename = $type.'_'.time().'.'.$file->getClientOriginalExtension();
        $path = $file->storeAs('branding', $filename, 'public');
        $publicUrl = Storage::url($path);

        // Update the setting in DB (Now in Settings table)
        $key = match ($type) {
            'logo_light' => 'site_logo_light',
            'logo_dark' => 'site_logo_dark',
            'favicon' => 'site_favicon',
            default => 'site_logo_dark',
        };

        // Try Core Setting first (where it should be)
        $updated = Setting::where('key', $key)->update(['value' => $publicUrl]);

        // Fallback for backward compatibility if migration didn't move it (unlikely)
        if (! $updated) {
            RecruitmentSetting::where('key', $key)->update(['value' => $publicUrl]);
        }

        // Bust global settings cache
        \Illuminate\Support\Facades\Cache::forget('system_settings_config');

        return response()->json([
            'message' => ucfirst(str_replace('_', ' ', $type)).' uploaded successfully',
            'path' => $publicUrl,
            'key' => $key,
        ]);
    }

    /**
     * Create a new SEO page entry (admin-only, no-code)
     */
    public function storeSeoEntry(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        $data = $request->validate([
            'path' => 'required|string|max:255',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string|max:500',
            'keywords' => 'nullable|string|max:500',
            'og_image' => 'nullable|string|max:500',
        ]);

        // Generate a unique key from the path
        $slug = Str::slug(trim($data['path'], '/') ?: 'root', '_');
        $key = 'seo_custom_'.$slug;

        // Check for duplicate path
        $existing = Setting::where('group', 'seo')->get()->first(function ($s) use ($data) {
            $val = json_decode($s->value, true);

            return is_array($val) && rtrim($val['path'] ?? '', '/') === rtrim($data['path'], '/');
        });

        if ($existing) {
            return response()->json(['message' => 'An SEO entry for this path already exists.'], 422);
        }

        $setting = Setting::create([
            'key' => $key,
            'value' => json_encode([
                'path' => '/'.ltrim($data['path'], '/'),
                'title' => $data['title'],
                'description' => $data['description'] ?? '',
                'keywords' => $data['keywords'] ?? '',
                'og_image' => $data['og_image'] ?? '',
                'is_system' => false,
            ]),
            'type' => 'json',
            'group' => 'seo',
            'label' => $data['title'],
            'description' => 'SEO metadata for '.$data['path'],
        ]);

        $this->bustSeoCache();

        return response()->json([
            'message' => 'SEO entry created successfully',
            'setting' => $setting,
        ], 201);
    }

    /**
     * Delete a custom (non-system) SEO entry
     */
    public function deleteSeoEntry(Request $request, string $key): JsonResponse
    {
        $this->authorizeAdmin($request);

        $setting = Setting::where('key', $key)->where('group', 'seo')->first();

        if (! $setting) {
            return response()->json(['message' => 'SEO entry not found.'], 404);
        }

        // Prevent deleting system entries
        $val = json_decode($setting->value, true);
        if (is_array($val) && ($val['is_system'] ?? false)) {
            return response()->json(['message' => 'System SEO entries cannot be deleted.'], 403);
        }

        $setting->delete();
        $this->bustSeoCache();

        return response()->json(['message' => 'SEO entry deleted successfully.']);
    }

    /**
     * Clear all SEO-related caches
     */
    private function bustSeoCache(): void
    {
        \Illuminate\Support\Facades\Cache::forget('seo_all_entries');
        \Illuminate\Support\Facades\Cache::forget('public_seo_settings');

        // Also clear individual seo_settings_* keys
        $seoKeys = Setting::where('group', 'seo')->pluck('key');
        foreach ($seoKeys as $k) {
            \Illuminate\Support\Facades\Cache::forget("seo_settings_{$k}");
        }
    }

    public function getDesignConfig(Request $request): JsonResponse
    {
        $settings = Setting::where('group', 'design')->get();
        $config = [];
        foreach ($settings as $s) {
            $config[$s->key] = json_decode($s->value, true);
        }
        return response()->json($config);
    }

    public function updateDesignConfig(Request $request): JsonResponse
    {
        $request->validate([
            'key' => 'required|string',
            'value' => 'nullable',
        ]);

        $key = $request->input('key');
        $value = $request->input('value');

        $setting = Setting::where('key', $key)->first();
        if ($setting) {
            $setting->update([
                'value' => is_array($value) || is_object($value) ? json_encode($value) : $value
            ]);
        } else {
            Setting::create([
                'key' => $key,
                'value' => is_array($value) || is_object($value) ? json_encode($value) : $value,
                'group' => 'design',
                'type' => 'json'
            ]);
        }

        // Bust settings/seo caches
        \Illuminate\Support\Facades\Cache::forget('seo_all_entries');
        \Illuminate\Support\Facades\Cache::forget('public_seo_settings');
        \Illuminate\Support\Facades\Cache::forget('system_settings_config');

        return response()->json(['message' => 'Design configuration updated successfully']);
    }

    protected function authorizeAdmin(Request $request)
    {
        $user = $request->user();
        if (! $user) {
            abort(401);
        }

        $isAdmin = $user->isAdmin();
        $isStaff = $user->role === 'staff';

        if (! $isAdmin && ! $isStaff) {
            abort(403, 'Unauthorized. Administrative access required.');
        }

        // For certain groups, ONLY admins are allowed
        $group = $request->query('group');
        $protectedGroups = ['system', 'security', 'access', 'general'];

        if ($group && in_array($group, $protectedGroups) && ! $isAdmin) {
            abort(403, 'Unauthorized. Only administrators can access core system settings.');
        }

        // Bulk update check
        if ($request->isMethod('put') && $request->has('settings') && ! $isAdmin) {
            abort(403, 'Unauthorized. Only administrators can perform bulk updates on settings.');
        }

        // Asset upload check
        if ($request->routeIs('*.uploadAsset') && ! $isAdmin) {
            abort(403, 'Unauthorized. Only administrators can upload site branding assets.');
        }
    }
}
