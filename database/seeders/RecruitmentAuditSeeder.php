<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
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

        // 2. Incomplete Company
        User::firstOrCreate(
            ['email' => 'audit.incomplete@example.com'],
            [
                'name' => 'Audit Incomplete Co',
                'password' => Hash::make('password'),
                'role' => 'user',
                'account_type' => 'company',
                'email_verified_at' => now(),
                'is_active' => true,
            ]
        );

        // 3. Complete Company
        $complete = User::firstOrCreate(
            ['email' => 'audit.complete@example.com'],
            [
                'name' => 'Audit Complete Co',
                'company_name' => 'Audit Complete Co',
                'password' => Hash::make('password'),
                'role' => 'user',
                'account_type' => 'company',
                'email_verified_at' => now(),
                'is_active' => true,
            ]
        );
        $complete->profile()->firstOrCreate([
            'phone' => '08012345678',
            'state' => 'Lagos',
            'city' => 'Lagos',
            'address' => '123 Audit Way',
        ]);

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
