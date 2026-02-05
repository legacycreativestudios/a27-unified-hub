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
        return "Users & Profiles";
    }

    public function getDescription(): string
    {
        return "Export and import user accounts along with their profile details.";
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
        $errors = [];
        if (empty($row['name'])) $errors[] = "Name is required.";
        if (empty($row['email'])) {
            $errors[] = "Email is required.";
        } elseif (!filter_var($row['email'], FILTER_VALIDATE_EMAIL)) {
            $errors[] = "Invalid email format.";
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

    public function import(array $row): void
    {
        $user = User::where('email', $row['email'])->first();

        if (!$user) {
            $user = User::create([
                'name' => $row['name'],
                'email' => $row['email'],
                'role' => $row['role'] ?? 'candidate',
                'status' => $row['status'] ?? 'active',
                'password' => Hash::make(Str::random(12)), // Random password for new users
            ]);
        } else {
            $user->update([
                'name' => $row['name'],
                'role' => $row['role'] ?? $user->role,
                'status' => $row['status'] ?? $user->status,
            ]);
        }

        // Update or create profile
        UserProfile::updateOrCreate(
            ['user_id' => $user->id],
            [
                'phone' => $row['phone'] ?? null,
                'address' => $row['address'] ?? null,
                'city' => $row['city'] ?? null,
                'state' => $row['state'] ?? null,
                'bio' => $row['bio'] ?? null,
            ]
        );
    }
}
