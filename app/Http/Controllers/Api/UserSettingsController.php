<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\UserSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class UserSettingsController extends Controller
{
    /**
     * Get all settings for the authenticated user.
     */
    public function index(Request $request): JsonResponse
    {
        $settings = $request->user()->settings()->get()->mapWithKeys(function ($item) {
            return [$item->type => $item->settings];
        });

        return response()->json([
            'success' => true,
            'settings' => $settings
        ]);
    }

    /**
     * Update or create a settings group for the user.
     */
    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'type' => 'required|string|max:50',
            'settings' => 'required|array'
        ]);

        $userSetting = UserSetting::updateOrCreate(
            ['user_id' => $request->user()->id, 'type' => $validated['type']],
            ['settings' => $validated['settings']]
        );

        return response()->json([
            'success' => true,
            'message' => ucfirst($validated['type']) . ' settings updated successfully.',
            'settings' => $userSetting->settings
        ]);
    }

    /**
     * Update the user's password securely.
     */
    public function updatePassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'confirmed', Password::defaults()],
        ]);

        $user = $request->user();

        if (!Hash::check($validated['current_password'], $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'The provided password does not match your current password.'
            ], 422);
        }

        $user->update([
            'password' => Hash::make($validated['password'])
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Password updated successfully.'
        ]);
    }

    /**
     * Update user profile information.
     */
    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $user->id,
            'current_password' => 'nullable|string',
        ]);

        // If email is changing, require the current password for security
        if ($validated['email'] !== $user->email) {
            if (empty($validated['current_password']) || !Hash::check($validated['current_password'], $user->password)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Your current password is required to change your email address for security reasons.'
                ], 422);
            }
        }

        $user->update([
            'name' => $validated['name'],
            'email' => $validated['email'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Profile updated successfully.',
            'user' => $user
        ]);
    }
}
