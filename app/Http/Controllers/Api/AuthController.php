<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\PendingRegistration;
use App\Models\User;
use App\Notifications\RegistrationOTPNotification;
use App\Notifications\ResetPasswordNotification;
use App\Notifications\WelcomeNotification;
use App\Jobs\NotifyModerators;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password as PasswordBroker;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;

class AuthController extends Controller
{
    /**
     * Send OTP for email verification before registration
     */
    public function sendOTP(Request $request): JsonResponse
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'phone' => ['required', 'string', 'max:20'],
            'password' => ['required', 'confirmed', Password::min(8)->letters()->mixedCase()->numbers()->symbols()],
            'account_type' => ['required', 'in:individual,company'],
            'company_name' => ['required_if:account_type,company', 'nullable', 'string', 'max:255'],
        ]);

        $pending = PendingRegistration::where('email', $request->email)->first();
        if ($pending && $pending->expires_at && \Carbon\Carbon::parse($pending->expires_at)->isFuture() && $pending->otp) {
            $token = $pending->otp;
        } else {
            $token = bin2hex(random_bytes(32));
        }

        $registrationData = [
            'name' => $request->name,
            'password' => Hash::make($request->password),
            'account_type' => $request->account_type,
            'phone' => $request->phone,
            'company_name' => $request->account_type === 'company' ? $request->company_name : null,
        ];

        PendingRegistration::updateOrCreate(
            ['email' => $request->email],
            [
                'otp' => $token,
                'registration_data' => $registrationData,
                'verified_at' => null,
                'token' => null,
                'expires_at' => now()->addMinutes(30),
            ]
        );

        // Send Notification
        try {
            // Using a dummy notifiable object for email only
            \Illuminate\Support\Facades\Notification::route('mail', $request->email)
                ->notify(new RegistrationOTPNotification($token, $request->email));

            return response()->json(['message' => 'Verification link sent to your email.']);
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('OTP notification failed: '.$e->getMessage());

            return response()->json(['message' => 'Failed to send verification link. Please try again later.'], 500);
        }
    }

    /**
     * Verify activation link / OTP and return a registration token or user token
     */
    public function verifyOTP(Request $request): JsonResponse
    {
        $request->validate([
            'email' => ['required', 'email'],
            'otp' => ['required', 'string', 'max:64'],
        ]);

        $pending = PendingRegistration::where('email', $request->email)->first();

        $isValid = false;
        if ($pending && $pending->expires_at && \Carbon\Carbon::parse($pending->expires_at)->isFuture()) {
            // Detect bcrypt hashes by their prefix (works on PHP 7 and PHP 8).
            // password_get_info() returns algo=0 on PHP 7 and algo=null on PHP 8
            // for non-hash strings, making the old `!== 0` check unreliable on PHP 8.
            if (str_starts_with((string) $pending->otp, '$')) {
                // Legacy hashed OTP (bcrypt)
                try {
                    if (Hash::check($request->otp, $pending->otp)) {
                        $isValid = true;
                    }
                } catch (\Throwable $e) {
                    // Fall through
                }
            } else {
                // Plain hex activation token — use timing-safe comparison
                if (hash_equals((string) $pending->otp, (string) $request->otp)) {
                    $isValid = true;
                }
            }
        }

        if (! $isValid) {
            if (User::where('email', $request->email)->exists()) {
                return response()->json([
                    'message' => 'Account is already active. Redirecting to login...',
                    'already_active' => true
                ], 200);
            }
            return response()->json(['message' => 'Invalid or expired activation link.'], 422);
        }

        // If we have registration details stored in the pending registration, complete signup now
        if ($pending && !empty($pending->registration_data)) {
            $regData = $pending->registration_data;

            // Ensure email isn't registered in the split second between sending and verification
            if (User::where('email', $request->email)->exists()) {
                return response()->json(['message' => 'Email is already registered.'], 422);
            }

            $user = User::create([
                'name' => $regData['name'],
                'email' => $request->email,
                'password' => $regData['password'], // Already hashed in sendOTP
                'account_type' => $regData['account_type'],
                'company_name' => $regData['company_name'] ?? null,
                'role' => ! User::where('role', 'admin')->exists() ? 'admin' : 'user',
                'is_active' => true,
            ]);

            $user->email_verified_at = now();
            $user->save();

            // Create initial profile with phone if provided
            if (!empty($regData['phone'])) {
                $user->profile()->create([
                    'phone' => $regData['phone'],
                ]);
            }

            // Delete pending registration
            $pending->delete();

            // Create auth token
            $token = $user->createToken('auth_token')->plainTextToken;

            // Send Welcome Notification
            try {
                $user->notify(new WelcomeNotification);
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning("Welcome notification failed for user {$user->id}: ".$e->getMessage());
            }

            // Notify Admins & Staff
            NotifyModerators::dispatch(
                'New User Registration',
                "A new {$user->account_type} account has been created by {$user->name} ({$user->email})",
                'info',
                "/dashboard/admin/users",
                'user-plus',
                'auth'
            );

            return response()->json([
                'message' => 'Registration successful',
                'user' => $this->formatUserResponse($user),
                'token' => $token,
                'auto_logged_in' => true,
            ], 201);
        }

        // Fallback for legacy flow (redirect to complete details page)
        $token = Str::random(64);

        $pending->update([
            'verified_at' => now(),
            'token' => $token,
        ]);

        return response()->json([
            'message' => 'Email verified successfully.',
            'registration_token' => $token,
        ]);
    }

    /**
     * Register a new user
     */
    public function register(Request $request): JsonResponse
    {
        // Check if public registration is enabled
        $isRegistrationEnabled = \App\Models\Setting::where('key', 'enable_registration')->value('value');

        // Default to true (1) if setting missing, or strict check?
        // Seeder sets it to '1' or '0'.
        // If it's literally '0' (string) or 0 (int) or false, we block.
        // Let's use strict logic: if it exists and is falsy, block.
        if ($isRegistrationEnabled !== null && ! $isRegistrationEnabled && $isRegistrationEnabled !== '1') {
            return response()->json(['message' => 'Public registration is currently disabled.'], 403);
        }

        $isFirstUser = ! User::exists();
        $isFirstAdmin = ! User::where('role', 'admin')->exists();

        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', 'confirmed', Password::min(8)->letters()->mixedCase()->numbers()->symbols()],
            'account_type' => ['required', 'in:individual,company'],
            'company_name' => ['required_if:account_type,company', 'nullable', 'string', 'max:255'],
            'registration_token' => [$isFirstUser ? 'nullable' : 'required', 'string'],
        ]);

        // Verify registration token (unless it's the first user and they don't have one)
        if (! $isFirstUser || $request->registration_token) {
            $pending = PendingRegistration::where('email', $request->email)
                ->where('token', $request->registration_token)
                ->where('verified_at', '>', now()->subHour())
                ->first();

            if (! $pending) {
                return response()->json(['message' => 'Email not verified or registration session expired.'], 422);
            }

            // Delete pending registration if it exists
            $pending->delete();
        }

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'account_type' => $request->account_type,
            'company_name' => $request->account_type === 'company' ? $request->company_name : null,
            'role' => $isFirstAdmin ? 'admin' : 'user', // First user is always admin
            'is_active' => true,
        ]);

        $user->email_verified_at = now();
        $user->save();

        // Profile created by UserObserver

        // Create auth token
        $token = $user->createToken('auth_token')->plainTextToken;

        // Send Welcome Notification
        try {
            $user->notify(new WelcomeNotification);
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning("Welcome notification failed for user {$user->id}: ".$e->getMessage());
        }

        // Notify Admins & Staff
        NotifyModerators::dispatch(
            'New User Registration',
            "A new {$user->account_type} account has been created by {$user->name} ({$user->email})",
            'info',
            "/dashboard/admin/users",
            'user-plus',
            'auth'
        );

        return response()->json([
            'message' => 'Registration successful',
            'user' => $this->formatUserResponse($user),
            'token' => $token,
        ], 201);
    }

    /**
     * Login user
     */
    public function login(Request $request): JsonResponse
    {
        $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        if (! Auth::attempt($request->only('email', 'password'))) {
            ActivityLog::log('login_failed', "Failed login attempt for email: {$request->email}", null, ['email' => $request->email]);

            return response()->json([
                'message' => 'Invalid login credentials',
            ], 401);
        }

        $user = User::where('email', $request->email)->first();

        if (! $user->is_active) {
            return response()->json([
                'message' => 'Your account has been suspended. Please contact support.',
            ], 403);
        }

        // Record login time
        $user->recordLogin();

        // Create auth token
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Login successful',
            'user' => $this->formatUserResponse($user),
            'token' => $token,
        ]);
    }

    /**
     * Logout user
     */
    public function logout(Request $request): JsonResponse
    {
        $accessToken = $request->user()->currentAccessToken();

        if ($accessToken instanceof \Laravel\Sanctum\PersonalAccessToken) {
            $accessToken->delete();
        }

        // intended for both web/api? If web, we might want to kill session too,
        // but often API logout just kills the token.
        // If it was a TransientToken (cookie auth), we can't 'delete' it.
        // The frontend usually handles clearing the cookie/state.

        return response()->json([
            'message' => 'Logged out successfully',
        ]);
    }

    /**
     * Get authenticated user with profile and onboarding status
     */
    public function user(Request $request): JsonResponse
    {
        $user = $request->user();
        $user->load('profile');

        return response()->json([
            'user' => $this->formatUserResponse($user),
        ]);
    }

    /**
     * Send password reset link
     */
    public function forgotPassword(Request $request): JsonResponse
    {
        $request->validate(['email' => 'required|email']);

        $user = User::where('email', $request->email)->first();

        if (! $user) {
            // We return success even if user not found for security reasons
            return response()->json(['message' => 'If your email is in our system, you will receive a reset link shortly.']);
        }

        // Generate token using Laravel's password broker (standardized with invitation flow)
        $token = PasswordBroker::broker()->createToken($user);

        try {
            $user->notify(new ResetPasswordNotification($token, $user->email));

            return response()->json(['message' => 'Password reset link sent successfully.']);
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error("Password reset notification failed for user {$user->id}: ".$e->getMessage());

            return response()->json(['message' => 'Failed to send reset link. Please try again later.'], 500);
        }
    }

    /**
     * Reset password
     */
    public function resetPassword(Request $request): JsonResponse
    {
        $request->validate([
            'token' => 'required',
            'email' => 'required|email',
            'password' => ['required', 'confirmed', Password::min(8)->letters()->mixedCase()->numbers()->symbols()],
        ]);

        // Attempt to reset using the broker (handles hashing, expiration, and user lookup)
        $status = PasswordBroker::broker()->reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function ($user, $password) {
                // Activate user if they were invited (pending/unverified)
                $user->password = Hash::make($password);

                if ($user->verification_status !== 'verified') {
                    $user->is_active = true;
                    $user->verification_status = 'verified';
                    $user->email_verified_at = now();
                }

                $user->save();
            }
        );

        if ($status === PasswordBroker::PASSWORD_RESET) {
            $user = User::where('email', $request->email)->first();
            $token = $user->createToken('auth_token')->plainTextToken;

            return response()->json([
                'message' => 'Password reset successful. You are now logged in.',
                'user' => $this->formatUserResponse($user),
                'token' => $token,
            ]);
        }

        // Map Laravel broker failure statuses to readable messages
        $message = match ($status) {
            PasswordBroker::INVALID_TOKEN => 'Invalid or expired token.',
            PasswordBroker::INVALID_USER => 'User not found.',
            default => 'Unable to reset password. Please try again.'
        };

        return response()->json(['message' => $message], 422);
    }

    /**
     * Format user response with profile completion status
     */
    private function formatUserResponse(User $user): array
    {
        $user->load('profile');

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'avatar' => $user->avatar,
            'account_type' => $user->account_type,
            'company_name' => $user->company_name,
            'role' => $user->role,
            'staff_role' => $user->staff_role,
            'is_active' => $user->is_active,
            'email_verified_at' => $user->email_verified_at,
            'created_at' => $user->created_at,
            'profile' => $user->profile,

            // Onboarding status
            'onboarding' => $this->getOnboardingStatus($user),

            // Module Access (Staff/Admin)
            'module_access' => $this->getModuleAccess($user),
        ];
    }

    /**
     * Get module access settings for the user
     */
    private function getModuleAccess(User $user): array
    {
        // Admins have full access
        if ($user->role === 'admin') {
            return [
                'recruitment' => true,
                'real_estate' => true,
                'cleaning' => true,
                'design' => true,
                'finance' => true,
            ];
        }

        // Staff: fetch from settings
        if ($user->role === 'staff') {
            $settings = \App\Models\Setting::where('key', 'like', 'access.modules.%')->get();

            // Default to true if setting missing? Or false?
            // Usually if not set, we assume enabled.
            $access = [
                'recruitment' => true,
                'real_estate' => true,
                'cleaning' => true,
                'design' => true,
                'finance' => false, // Finance usually strict default
            ];

            foreach ($settings as $setting) {
                // key: access.modules.recruitment -> recruitment
                $module = str_replace('access.modules.', '', $setting->key);

                // Value is stored as '1'/'0' string usually for boolean settings
                $value = $setting->value === '1' || $setting->value === 'true' || $setting->value === true || $setting->value === 1;

                $access[$module] = $value;
            }

            return $access;
        }

        // Standard users (employers/candidates) - access depends on their account type usually
        // but for this specific "module access control" feature, it targeted staff.
        // Users have all enabled by default, restricted by middleware/subscription elsewhere.
        return [
            'recruitment' => true,
            'real_estate' => true,
            'cleaning' => true,
            'design' => true,
            'finance' => false,
        ];
    }

    /**
     * Calculate onboarding/profile completion status
     */
    private function getOnboardingStatus(User $user): array
    {
        $profile = $user->profile;
        $steps = [];
        $completedSteps = 0;

        if ($user->isCompany()) {
            // Organization onboarding steps
            $steps = [
                'basic_info' => [
                    'label' => 'Basic Information',
                    'description' => 'Industry, Company Size, City, State',
                    'completed' => ! empty($profile?->industry) &&
                                  ! empty($profile?->company_size) &&
                                  ! empty($profile?->city) &&
                                  ! empty($profile?->state),
                    'required' => true,
                ],
                'company_profile' => [
                    'label' => 'Company Profile',
                    'description' => 'Company Description',
                    'completed' => ! empty($profile?->company_description),
                    'required' => true,
                ],
                'contact_details' => [
                    'label' => 'Contact Details',
                    'description' => 'Phone, Address, Contact Person',
                    'completed' => ! empty($profile?->phone) && ! empty($profile?->address) && ! empty($profile?->contact_person),
                    'required' => true,
                ],
                'business_verification' => [
                    'label' => 'Business Verification',
                    'description' => 'CAC Registration Number',
                    'completed' => ! empty($profile?->company_registration),
                    'required' => false, // Optional for now, enforced elsewhere if needed or just nice to have
                ],
                'billing_info' => [
                    'label' => 'Billing Information',
                    'description' => 'Billing Email',
                    'completed' => ! empty($profile?->billing_email),
                    'required' => false,
                ],
            ];
        } else {
            // Individual candidate onboarding steps
            $primaryResume = $user->resumes()->where('is_primary', true)->first() ?? $user->resumes()->first();
            $hasSkills = $primaryResume && is_array($primaryResume->skills) && count($primaryResume->skills) > 0;
            $hasExperience = $primaryResume && is_array($primaryResume->experience) && count($primaryResume->experience) > 0;
            $hasEducation = $primaryResume && is_array($primaryResume->education) && count($primaryResume->education) > 0;
            $hasPhone = ! empty($profile?->phone) || ! empty($primaryResume?->phone);
            $hasLocation = ! empty($profile?->city) && ! empty($profile?->state);
            $hasBio = ! empty($profile?->bio) || ! empty($primaryResume?->bio);
            $hasTitle = ! empty($primaryResume?->title);

            $steps = [
                'phone' => [
                    'label' => 'Contact Phone Number',
                    'description' => 'Your active phone number',
                    'completed' => $hasPhone,
                    'required' => true,
                ],
                'location' => [
                    'label' => 'City & State',
                    'description' => 'Your current residential location',
                    'completed' => $hasLocation,
                    'required' => true,
                ],
                'profile_bio' => [
                    'label' => 'Professional Summary',
                    'description' => 'A brief overview of your background',
                    'completed' => $hasBio,
                    'required' => true,
                ],
                'cv_title' => [
                    'label' => 'Professional Headline',
                    'description' => 'Your desired job title (e.g. Sales Associate)',
                    'completed' => $hasTitle,
                    'required' => true,
                ],
                'cv_skills' => [
                    'label' => 'Key Skills',
                    'description' => 'At least 1 listed technical or professional skill',
                    'completed' => $hasSkills,
                    'required' => true,
                ],
                'cv_experience' => [
                    'label' => 'Work Experience',
                    'description' => 'At least 1 work history entry',
                    'completed' => $hasExperience,
                    'required' => true,
                ],
                'cv_education' => [
                    'label' => 'Education',
                    'description' => 'At least 1 academic qualification entry',
                    'completed' => $hasEducation,
                    'required' => true,
                ],
            ];
        }

        // Calculate completion and missing fields
        $totalRequired = 0;
        $completedRequired = 0;
        $missingFields = [];

        foreach ($steps as $key => $step) {
            if ($step['completed']) {
                $completedSteps++;
            }
            if ($step['required']) {
                $totalRequired++;
                if ($step['completed']) {
                    $completedRequired++;
                } else {
                    $missingFields[] = $step['label'];
                }
            }
        }

        $totalSteps = count($steps);
        $percentComplete = $totalSteps > 0 ? round(($completedSteps / $totalSteps) * 100) : 0;
        $isComplete = $completedRequired >= $totalRequired;

        return [
            'steps' => $steps,
            'completed_steps' => $completedSteps,
            'total_steps' => $totalSteps,
            'percent_complete' => $percentComplete,
            'is_complete' => $isComplete,
            'missing_fields' => $missingFields,
            'show_prompt' => ! $isComplete, // Show onboarding prompt if required steps incomplete
        ];
    }
}
