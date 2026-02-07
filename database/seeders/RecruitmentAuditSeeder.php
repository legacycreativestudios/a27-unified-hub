<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\UserProfile;
use Illuminate\Support\Facades\Hash;

class RecruitmentAuditSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * This is a standalone seeder for AUDIT purposes only.
     */
    public function run(): void
    {
        // 1. Create a Staff User (Moderator)
        $staff = User::firstOrCreate(
            ['email' => 'audit.staff@example.com'],
            [
                'name' => 'Audit Staff',
                'password' => Hash::make('password'),
                'role' => 'staff',
                'staff_role' => 'moderator',
                'email_verified_at' => now(),
                'is_active' => true,
            ]
        );

        // 2. [REMOVED] Individual/Candidate and Staff only for Seeders
        // Organization accounts should be created manually via registration flow.

        // 4. Create a Candidate
        $candidate = User::firstOrCreate(
            ['email' => 'audit.candidate@example.com'],
            [
                'name' => 'Audit Candidate',
                'password' => Hash::make('password'),
                'role' => 'user',
                'account_type' => 'individual',
                'email_verified_at' => now(),
                'is_active' => true,
            ]
        );
        
        $this->command->info('Recruitment Audit Accounts Created:');
        $this->command->info('- Staff: audit.staff@example.com');
        $this->command->info('- Candidate: audit.candidate@example.com');
    }
}
