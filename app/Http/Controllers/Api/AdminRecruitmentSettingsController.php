<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\RecruitmentSetting;
use Illuminate\Http\JsonResponse;

class AdminRecruitmentSettingsController extends Controller
{
    /**
     * Get all recruitment settings
     */
    public function index(Request $request): JsonResponse
    {
        // Ensure only admin access
        $this->authorizeAdmin($request);

        $settings = RecruitmentSetting::all();
        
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
            'settings.*.key' => 'required|string|exists:recruitment_settings,key',
            'settings.*.value' => 'nullable',
        ]);

        foreach ($inputs['settings'] as $item) {
            RecruitmentSetting::where('key', $item['key'])->update(['value' => $item['value']]);
            // Clear cache for this key
            \Illuminate\Support\Facades\Cache::forget("recruitment_setting_{$item['key']}");
        }

        return response()->json([
            'message' => 'Settings updated successfully',
            'settings' => RecruitmentSetting::all()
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
