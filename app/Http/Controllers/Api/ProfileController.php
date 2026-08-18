<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Media;
use App\Models\Setting;
use App\Models\User;
use App\Models\UserProfile;
use App\Notifications\UpgradeRequested;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
    /**
     * Get current user's profile
     */
    public function show(Request $request): JsonResponse
    {
        $user = $request->user();
        $user->load('profile');

        return response()->json([
            'profile' => $user->profile,
            'account_type' => $user->account_type,
            'company_name' => $user->company_name,
        ]);
    }

    /**
     * Update profile - handles both individual and organization fields
     */
    public function update(Request $request): JsonResponse
    {
        $user = $request->user();

        // Base validation rules
        $rules = [
            'phone' => [$user->isIndividual() ? 'required' : 'nullable', 'string', 'max:20'],
            'address' => ['nullable', 'string', 'max:500'],
            'city' => ['nullable', 'string', 'max:100'],
            'state' => ['nullable', 'string', 'max:100'],
            'country' => ['nullable', 'string', 'max:100'],
            'bio' => ['nullable', 'string', 'max:1000'],
            'preferred_locations' => ['nullable', 'array'],
            'preferred_locations.*' => ['string', 'max:100'],
            'willing_to_relocate' => ['nullable', 'boolean'],
        ];

        // Add organization-specific validation if company account
        if ($user->isCompany()) {
            $rules = array_merge($rules, [
                'company_registration' => ['nullable', 'string', 'max:50'],
                'company_size' => ['nullable', Rule::in(array_keys(UserProfile::getCompanySizeOptions()))],
                'industry' => ['nullable', Rule::in(array_keys(UserProfile::getIndustryOptions()))],
                'company_description' => ['nullable', 'string', 'max:2000'],
                'company_website' => ['nullable', 'url', 'max:255'],
                'contact_person' => ['nullable', 'string', 'max:255'],
                'contact_phone' => ['nullable', 'string', 'max:20'],
                'billing_email' => ['nullable', 'email', 'max:255'],
                'billing_address' => ['nullable', 'string', 'max:500'],
                'tax_id' => ['nullable', 'string', 'max:50'],
            ]);
        }

        $validated = $request->validate($rules);

        // Update or create profile
        $profile = $user->profile ?? new UserProfile(['user_id' => $user->id]);
        $profile->fill($validated);
        $profile->save();

        // Sync location & phone to primary resume if user is an individual/candidate
        if ($user->isIndividual()) {
            $resume = $user->resumes()->where('is_primary', true)->first() 
                      ?? $user->resumes()->first() 
                      ?? $user->resumes()->create(['title' => 'My Resume', 'is_primary' => true]);

            $resumeData = array_filter([
                'phone' => $validated['phone'] ?? $profile->phone,
                'city'  => $validated['city'] ?? $profile->city,
                'state' => $validated['state'] ?? $profile->state,
            ], fn($v) => !is_null($v));

            if (array_key_exists('preferred_locations', $validated)) {
                $resumeData['preferred_locations'] = $validated['preferred_locations'];
            }
            if (array_key_exists('willing_to_relocate', $validated)) {
                $resumeData['willing_to_relocate'] = $validated['willing_to_relocate'];
            }

            if (!empty($resumeData)) {
                $resume->update($resumeData);
            }
        }

        // Also update company_name on user if provided
        if ($user->isCompany() && $request->has('company_name')) {
            $user->update(['company_name' => $request->company_name]);
        }

        // Reload with fresh data
        $user->refresh();
        $user->load('profile');

        return response()->json([
            'message' => 'Profile updated successfully',
            'profile' => $user->profile,
        ]);
    }

    /**
     * Upload avatar
     */
    public function uploadAvatar(Request $request): JsonResponse
    {
        $maxSize = Setting::getValue('max_file_size', 10240);
        $request->validate([
            'avatar' => ['required', 'image', 'mimes:jpeg,png,jpg,webp', 'max:'.$maxSize],
        ]);

        $user = $request->user();

        // Delete old avatar if exists
        if ($user->avatar && Storage::disk('public')->exists($user->avatar)) {
            Storage::disk('public')->delete($user->avatar);
        }

        // Store new avatar
        $file = $request->file('avatar');
        $originalName = $file->getClientOriginalName();
        $filename = uniqid() . '_' . $originalName;
        $path = $file->storeAs('avatars', $filename, 'public');

        // Create media entry under 'avatars' collection
        $media = Media::create([
            'user_id' => $user->id,
            'filename' => $filename,
            'original_name' => $originalName,
            'path' => $path,
            'disk' => 'public',
            'mime_type' => $file->getMimeType(),
            'size' => $file->getSize(),
            'collection' => 'avatars',
        ]);

        $user->syncMedia([$media->id], 'avatar');
        $user->update(['avatar' => $path]);

        return response()->json([
            'message' => 'Avatar uploaded successfully',
            'avatar' => $path,
            'avatar_url' => Storage::disk('public')->url($path),
        ]);
    }

    /**
     * Remove avatar
     */
    public function removeAvatar(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user->avatar && Storage::disk('public')->exists($user->avatar)) {
            Storage::disk('public')->delete($user->avatar);
        }

        $user->update(['avatar' => null]);

        return response()->json([
            'message' => 'Avatar removed successfully',
        ]);
    }

    /**
     * Set avatar from media item
     */
    public function setAvatarFromMedia(Request $request): JsonResponse
    {
        $request->validate([
            'media_id' => ['required', 'exists:media,id'],
        ]);

        $user = $request->user();
        $media = Media::findOrFail($request->media_id);

        if ($user->role !== 'admin' && $media->user_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $user->syncMedia([$media->id], 'avatar');
        $media->update(['collection' => 'avatars']);

        $path = $media->is_external ? $media->external_url : $media->path;
        $user->update(['avatar' => $path]);

        return response()->json([
            'message' => 'Avatar updated successfully',
            'avatar' => $path,
            'avatar_url' => $media->url,
        ]);
    }

    /**
     * Upload CV (for job seekers)
     */
    public function uploadCV(Request $request): JsonResponse
    {
        $maxSize = Setting::getValue('max_file_size', 10240);
        $request->validate([
            'cv' => ['required', 'file', 'mimes:pdf,doc,docx', 'max:'.$maxSize],
        ]);

        $user = $request->user();
        $profile = $user->profile;

        if (! $profile) {
            $profile = UserProfile::create(['user_id' => $user->id]);
        }

        // Delete old CV if exists
        if ($profile->cv_file && Storage::disk('public')->exists($profile->cv_file)) {
            Storage::disk('public')->delete($profile->cv_file);
        }

        // Store new CV (Private Storage)
        $originalName = $request->file('cv')->getClientOriginalName();
        $path = $request->file('cv')->store('cvs', 'private');

        $profile->update([
            'cv_file' => $path,
            'preferences' => array_merge($profile->preferences ?? [], [
                'cv_original_name' => $originalName,
                'cv_uploaded_at' => now()->toIso8601String(),
            ]),
        ]);

        return response()->json([
            'message' => 'CV uploaded successfully',
            'cv_file' => $path,
            'cv_url' => null, // Secure storage, no public URL
            'cv_name' => $originalName,
        ]);
    }

    /**
     * Remove CV
     */
    public function removeCV(Request $request): JsonResponse
    {
        $user = $request->user();
        $profile = $user->profile;

        if ($profile && $profile->cv_file) {
            if (Storage::disk('public')->exists($profile->cv_file)) {
                Storage::disk('public')->delete($profile->cv_file);
            }

            $preferences = $profile->preferences ?? [];
            unset($preferences['cv_original_name'], $preferences['cv_uploaded_at']);

            $profile->update([
                'cv_file' => null,
                'preferences' => $preferences,
            ]);
        }

        return response()->json([
            'message' => 'CV removed successfully',
        ]);
    }

    /**
     * Upload company logo (for organizations)
     */
    public function uploadLogo(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user->isCompany()) {
            return response()->json([
                'message' => 'Only company accounts can upload logos',
            ], 403);
        }

        $maxSize = Setting::getValue('max_file_size', 10240);
        $request->validate([
            'logo' => ['required', 'image', 'mimes:jpeg,png,jpg,webp,svg', 'max:'.$maxSize],
        ]);

        $profile = $user->profile;

        if (! $profile) {
            $profile = UserProfile::create(['user_id' => $user->id]);
        }

        // Delete old logo if exists
        if ($profile->company_logo && Storage::disk('public')->exists($profile->company_logo)) {
            Storage::disk('public')->delete($profile->company_logo);
        }

        // Store new logo
        $path = $request->file('logo')->store('logos', 'public');

        $profile->update(['company_logo' => $path]);

        return response()->json([
            'message' => 'Logo uploaded successfully',
            'logo' => $path,
            'logo_url' => Storage::disk('public')->url($path),
        ]);
    }

    /**
     * Set logo from media item
     */
    public function setLogoFromMedia(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user->isCompany()) {
            return response()->json(['message' => 'Only company accounts can set logos'], 403);
        }

        $request->validate([
            'media_id' => ['required', 'exists:media,id'],
        ]);

        $media = Media::findOrFail($request->media_id);

        if ($user->role !== 'admin' && $media->user_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $profile = $user->profile ?? UserProfile::create(['user_id' => $user->id]);
        $profile->syncMedia([$media->id], 'logo');

        $path = $media->is_external ? $media->external_url : $media->path;
        $profile->update(['company_logo' => $path]);

        return response()->json([
            'message' => 'Logo updated successfully',
            'logo' => $path,
            'logo_url' => $media->url,
        ]);
    }

    /**
     * Get profile completion requirements for specific actions
     */
    public function requirements(Request $request): JsonResponse
    {
        $user = $request->user();
        $profile = $user->profile;
        $action = $request->query('action', 'general');

        $requirements = [];
        $canProceed = true;

        switch ($action) {
            case 'post_job':
                // Employers need CAC registration to post jobs
                // Management (Admin/Staff) can always post jobs
                if (! $user->isCompany() && ! $user->isAdmin() && ! $user->isStaff()) {
                    $canProceed = false;
                    $requirements[] = [
                        'field' => 'account_type',
                        'message' => 'Only company accounts can post jobs',
                        'action' => 'switch_account',
                    ];
                } elseif (! $user->isAdmin() && ! $user->isStaff() && empty($profile?->company_registration)) {
                    $canProceed = false;
                    $requirements[] = [
                        'field' => 'company_registration',
                        'message' => 'Please add your CAC registration number to post jobs',
                        'action' => 'complete_profile',
                    ];
                }
                break;

            case 'apply_job':
                // Job seekers need CV to apply
                if ($user->isCompany()) {
                    $canProceed = false;
                    $requirements[] = [
                        'field' => 'account_type',
                        'message' => 'Company accounts cannot apply for jobs',
                        'action' => null,
                    ];
                } elseif (empty($profile?->cv_file)) {
                    $canProceed = false;
                    $requirements[] = [
                        'field' => 'cv_file',
                        'message' => 'Please upload your CV to apply for jobs',
                        'action' => 'upload_cv',
                    ];
                }
                break;

            case 'book_service':
                // All users need phone and address to book services
                if (empty($profile?->phone)) {
                    $canProceed = false;
                    $requirements[] = [
                        'field' => 'phone',
                        'message' => 'Please add your phone number',
                        'action' => 'complete_profile',
                    ];
                }
                if (empty($profile?->address)) {
                    $canProceed = false;
                    $requirements[] = [
                        'field' => 'address',
                        'message' => 'Please add your address',
                        'action' => 'complete_profile',
                    ];
                }
                break;

            case 'make_payment':
                // Organizations need billing info for invoicing
                if ($user->isCompany() && empty($profile?->billing_email)) {
                    $requirements[] = [
                        'field' => 'billing_email',
                        'message' => 'Add billing email for invoice delivery',
                        'action' => 'complete_profile',
                        'optional' => true,
                    ];
                }
                break;
        }

        return response()->json([
            'action' => $action,
            'can_proceed' => $canProceed,
            'requirements' => $requirements,
        ]);
    }

    /**
     * Upgrade individual account to company account
     */
    public function upgradeToCompany(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user->account_type === 'company') {
            return response()->json(['message' => 'Account is already a company account'], 400);
        }

        if ($user->verification_status === 'pending') {
            return response()->json(['message' => 'Upgrade request is already pending approval'], 400);
        }

        $validated = $request->validate([
            'company_name' => ['required', 'string', 'max:255'],
            'company_registration' => ['nullable', 'string', 'max:50'], // Optional but recommended
            'industry' => ['nullable', Rule::in(array_keys(UserProfile::getIndustryOptions()))],
            'company_description' => ['nullable', 'string', 'max:2000'],
        ]);

        // Update user to pending status
        $user->update([
            // 'account_type' => 'company', // Do not change yet
            'company_name' => $validated['company_name'],
            'verification_status' => 'pending',
            'upgrade_requested_at' => now(),
        ]);

        // Update profile with company details
        $profile = $user->profile ?? new UserProfile(['user_id' => $user->id]);
        $profile->fill([
            'company_registration' => $validated['company_registration'] ?? null,
            'industry' => $validated['industry'] ?? null,
            'company_description' => $validated['company_description'] ?? null,
        ]);
        $profile->save();

        // Notify Admins
        try {
            $admins = User::admins()->get();
            Notification::send($admins, new UpgradeRequested($user));
        } catch (\Exception $e) {
            // Log error but don't fail the request
            \Log::error('Failed to send upgrade notification: '.$e->getMessage());
        }

        // Refresh user to start new session state if needed
        $user->refresh();
        $user->load('profile');

        return response()->json([
            'message' => 'Account upgrade requested. Pending admin approval.',
            'user' => $user,
        ]);
    }

    /**
     * Get options for profile dropdowns
     */
    public function options(): JsonResponse
    {
        return response()->json([
            'company_sizes' => UserProfile::getCompanySizeOptions(),
            'industries' => UserProfile::getIndustryOptions(),
            'countries' => [
                'Nigeria' => 'Nigeria',
                'Ghana' => 'Ghana',
                'Kenya' => 'Kenya',
                'South Africa' => 'South Africa',
                'Other' => 'Other',
            ],
            'nigerian_states' => [
                'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
                'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT', 'Gombe',
                'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara',
                'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau',
                'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
            ],
        ]);
    }
}
