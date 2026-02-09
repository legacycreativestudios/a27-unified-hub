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
            // Use concat instead of merge to avoid overwriting settings with overlapping IDs
            $settings = Setting::all()->concat(RecruitmentSetting::all());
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
            // Determine which model to use based on key or simply try primary Setting first
            // Note: RecruitmentSetting might be deprecated or specialized.
            // For now, we update in whatever table the key exists.
            
            $updated = Setting::where('key', $item['key'])->update(['value' => $item['value']]);
            
            if (!$updated) {
                RecruitmentSetting::where('key', $item['key'])->update(['value' => $item['value']]);
            }

            // Global side effects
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
        if (!$user) abort(401);

        $isAdmin = $user->isAdmin();
        $isStaff = $user->role === 'staff';

        if (!$isAdmin && !$isStaff) {
            abort(403, 'Unauthorized. Administrative access required.');
        }

        // For certain groups, ONLY admins are allowed
        $group = $request->query('group');
        $protectedGroups = ['system', 'security', 'access', 'general'];
        
        if ($group && in_array($group, $protectedGroups) && !$isAdmin) {
             abort(403, 'Unauthorized. Only administrators can access core system settings.');
        }

        // Bulk update check
        if ($request->isMethod('put') && $request->has('settings') && !$isAdmin) {
             // If any setting in a bulk update belongs to a protected group, block it
             // For simplicity, we block bulk updates for staff if they contain non-recruitment keys
             // but let's just make update Admin-only for now as per plan "system branding and core settings remain isAdmin only"
             abort(403, 'Unauthorized. Only administrators can perform bulk updates on settings.');
        }

        // Asset upload check
        if ($request->routeIs('*.uploadAsset') && !$isAdmin) {
             abort(403, 'Unauthorized. Only administrators can upload site branding assets.');
        }
    }
}
