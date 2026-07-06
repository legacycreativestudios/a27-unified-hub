<?php

namespace App\Handlers\Data;

use App\Contracts\DataHandlerInterface;
use App\Models\User;
use App\Models\UserProfile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class UserHandler implements DataHandlerInterface
{
    public function getName(): string
    {
        return 'Users & Profiles';
    }

    public function getDescription(): string
    {
        return 'Export and import user accounts along with their profile details.';
    }

    public function getHeaders(): array
    {
        return [
            'name' => 'Full Name',
            'email' => 'Email Address',
            'role' => 'Role (admin, staff, candidate, employer)',
            'status' => 'Status (active, suspended)',
            'phone' => 'Phone Number',
            'address' => 'Full Address',
            'city' => 'City',
            'state' => 'State',
            'bio' => 'Professional Bio',
        ];
    }

    public function validate(array $row): ?array
    {
        // Normalize keys to lowercase for easier validation if they come in mixed case
        $data = array_change_key_case($row, CASE_LOWER);

        $errors = [];
        // Support both "name" and "Full Name"
        $name = $data['name'] ?? $data['full name'] ?? null;
        $email = $data['email'] ?? $data['email address'] ?? null;

        if (empty($name)) {
            $errors[] = 'Name is required. (Available keys: '.implode(', ', array_keys($data)).')';
        }
        if (empty($email)) {
            $errors[] = 'Email is required. (Available keys: '.implode(', ', array_keys($data)).')';
        } elseif (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $errors[] = 'Invalid email format.';
        }

        return empty($errors) ? null : $errors;
    }

    public function export(Collection $data): array
    {
        return $data->map(function ($user) {
            return [
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'status' => $user->status,
                'phone' => $user->profile->phone ?? '',
                'address' => $user->profile->address ?? '',
                'city' => $user->profile->city ?? '',
                'state' => $user->profile->state ?? '',
                'bio' => $user->profile->bio ?? '',
            ];
        })->toArray();
    }

    public function import(array $row, bool $isDryRun = false): void
    {
        // Normalize keys
        $data = array_change_key_case($row, CASE_LOWER);

        $name = $data['name'] ?? $data['full name'] ?? null;
        $email = $data['email'] ?? $data['email address'] ?? null;

        // Skip if vital data missing (should be caught by validate)
        if (! $email) {
            return;
        }

        $user = User::where('email', $email)->first();
        $isNewUser = false;

        // Map CSV Role to DB Role & Account Type
        $rawRole = strtolower($data['role'] ?? '');
        $dbRole = 'user'; // Default
        $accountType = 'individual'; // Default

        if ($rawRole === 'admin') {
            $dbRole = 'admin';
        } elseif ($rawRole === 'staff') {
            $dbRole = 'staff';
        } elseif ($rawRole === 'employer' || $rawRole === 'company') {
            $dbRole = 'user';
            $accountType = 'company';
        } elseif ($rawRole === 'candidate' || $rawRole === 'user') {
            $dbRole = 'user';
            $accountType = 'individual';
        }

        // Map Status
        $rawStatus = strtolower($data['status'] ?? '');
        $isActive = in_array($rawStatus, ['active', '1', 'true', 'yes']);

        if (! $user) {
            $isNewUser = true;
            $user = User::create([
                'name' => $name,
                'email' => $email,
                'role' => $dbRole,
                'account_type' => $accountType,
                'is_active' => $isActive,
                'status' => $isActive ? 'active' : 'suspended', // Keep status for legacy compatibility if needed
                'password' => Hash::make(Str::random(12)), // Random password for new users
                'verification_status' => 'invited', // Mark as invited
            ]);
        } else {
            $user->update([
                'name' => $name,
                'role' => $dbRole,
                'account_type' => $accountType,
                'is_active' => $isActive,
            ]);
        }

        // Update or create profile
        UserProfile::updateOrCreate(
            ['user_id' => $user->id],
            [
                'phone' => $data['phone'] ?? $data['phone number'] ?? null,
                'address' => $data['address'] ?? $data['full address'] ?? null,
                'city' => $data['city'] ?? null,
                'state' => $data['state'] ?? null,
                'bio' => $data['bio'] ?? $data['professional bio'] ?? null,
            ]
        );

        // Send Invitation if new user AND not a dry run
        if ($isNewUser && ! $isDryRun) {
            $token = \Illuminate\Support\Facades\Password::broker()->createToken($user);
            
            $frontendUrl = config('app.frontend_url');
            if (empty($frontendUrl) || str_contains($frontendUrl, 'localhost') || str_contains($frontendUrl, '127.0.0.1')) {
                $appUrl = config('app.url');
                if ($appUrl && !str_contains($appUrl, 'localhost') && !str_contains($appUrl, '127.0.0.1')) {
                    $frontendUrl = $appUrl;
                }
            }
            $frontendUrl = rtrim($frontendUrl ?: 'http://localhost:5173', '/');
            $resetUrl = $frontendUrl."/reset-password?token={$token}&email=".urlencode($user->email);

            try {
                $user->notify(new \App\Notifications\UserInvited($resetUrl));
            } catch (\Exception $e) {
                // Log but don't fail import
                \Illuminate\Support\Facades\Log::error("Failed to send invite to {$user->email}: ".$e->getMessage());
            }
        }
    }
}
