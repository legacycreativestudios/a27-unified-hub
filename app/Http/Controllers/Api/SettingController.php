<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\RecruitmentSetting;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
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
            if (in_array($group, ['general', 'system', 'features', 'email'])) {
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
            $settings = Setting::all()->merge(RecruitmentSetting::all());
        }

        return response()->json([
            'settings' => $settings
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
            // Try updating Core Setting first
            $updated = Setting::where('key', $item['key'])->update(['value' => $item['value']]);
            
            // If not found in core settings, try recruitment settings
            if (!$updated) {
                RecruitmentSetting::where('key', $item['key'])->update(['value' => $item['value']]);
            }

            // Clear maintenance_mode cache if it was updated
            if ($item['key'] === 'maintenance_mode') {
                \Illuminate\Support\Facades\Cache::forget('maintenance_mode');
            }
        }

        return response()->json([
            'message' => 'Settings updated successfully',
            'settings' => Setting::all()->merge(RecruitmentSetting::all())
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
        
        $filename = $type . '_' . time() . '.' . $file->getClientOriginalExtension();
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
        if (!$updated) {
            RecruitmentSetting::where('key', $key)->update(['value' => $publicUrl]);
        }

        return response()->json([
            'message' => ucfirst(str_replace('_', ' ', $type)) . ' uploaded successfully',
            'path' => $publicUrl,
            'key' => $key
        ]);
    }

    protected function authorizeAdmin(Request $request)
    {
        $user = $request->user();
        if (!$user || !$user->isAdmin()) {
            abort(403, 'Unauthorized. Admin access required.');
        }
    }
}
