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
        $completeProfile = $complete->profile()->firstOrNew();
        $completeProfile->fill([
            'phone' => '08012345678',
            'state' => 'Lagos',
            'city' => 'Lagos',
            'address' => '123 Audit Way',
            'industry' => 'technology',
            'company_size' => '11-50',
            'company_description' => 'Audit complete company profile description.',
        ])->save();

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

        \App\Models\Resume::updateOrCreate(
            ['user_id' => $candidate->id, 'is_primary' => true],
            [
                'title' => 'Software Engineer',
                'bio' => 'Experienced software engineer specializing in Laravel, React, and databases.',
                'phone' => '08098765432',
                'city' => 'Lagos',
                'state' => 'Lagos',
                'skills' => ['PHP', 'Laravel', 'React', 'MySQL'],
                'experience' => [
                    [
                        'title' => 'Junior Developer',
                        'company' => 'Tech Corp',
                        'start_date' => '2023-01',
                        'end_date' => '2024-01',
                        'description' => 'Developed cool features.'
                    ]
                ],
                'education' => [
                    [
                        'institution' => 'University of Tech',
                        'degree' => 'B.Sc. Computer Science',
                        'start_date' => '2019-09',
                        'end_date' => '2023-06'
                    ]
                ],
                'job_category_ids' => [1],
                'preferred_job_type' => ['full-time'],
                'experience_level' => '1-2-years',
                'education_level' => ['bachelors-degree'],
            ]
        );

        $this->command->info('Recruitment Audit Accounts Created:');
        $this->command->info('- Staff: audit.staff@example.com');
        $this->command->info('- Candidate: audit.candidate@example.com');
    }
}
