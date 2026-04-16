<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class AccessControlIsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $settings = [
            // Module Access (Staff)
            [
                'key' => 'access.modules.recruitment',
                'value' => '1',
                'type' => 'boolean',
                'group' => 'access',
                'label' => 'Recruitment Management',
                'description' => 'Post jobs, view applications, and manage interviews.',
            ],
            [
                'key' => 'access.modules.real_estate',
                'value' => '1',
                'type' => 'boolean',
                'group' => 'access',
                'label' => 'Real Estate Management',
                'description' => 'Manage property listings, viewings, and inquiries.',
            ],
            [
                'key' => 'access.modules.cleaning',
                'value' => '1',
                'type' => 'boolean',
                'group' => 'access',
                'label' => 'Cleaning Services',
                'description' => 'View bookings and assign cleaners.',
            ],
            [
                'key' => 'access.modules.design',
                'value' => '1',
                'type' => 'boolean',
                'group' => 'access',
                'label' => 'Interior Design',
                'description' => 'Manage design project requests.',
            ],
            [
                'key' => 'access.modules.design_hub',
                'value' => '0',
                'type' => 'boolean',
                'group' => 'access',
                'label' => 'Visual Design Hub',
                'description' => 'Manage navbar, footer, and branding sliders. (Recommended: Admin Only)',
            ],
            [
                'key' => 'access.modules.finance',
                'value' => '0',
                'type' => 'boolean',
                'group' => 'access',
                'label' => 'Financial Data View',
                'description' => 'Access to revenue stats and transaction logs. (Recommended: Off)',
            ],

            // Security Policies
            [
                'key' => 'security.public_registration',
                'value' => '1',
                'type' => 'boolean',
                'group' => 'security',
                'label' => 'Public Registration',
                'description' => 'Allow anyone to create an account',
            ],
            [
                'key' => 'security.force_logout',
                'value' => '0',
                'type' => 'boolean',
                'group' => 'security',
                'label' => 'Force Logout on Browser Close',
                'description' => 'Require login every session',
            ],
        ];

        foreach ($settings as $setting) {
            Setting::firstOrCreate(
                ['key' => $setting['key']],
                $setting
            );
        }
    }
}
