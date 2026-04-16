<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SettingsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $settings = [
            // General Platform Settings (Migrated from RecruitmentSettings)
            [
                'key' => 'site_name',
                'value' => 'A27 Global Services',
                'type' => 'string',
                'group' => 'general',
                'label' => 'Platform Name',
                'description' => 'The brand name used throughout the platform.',
            ],
            [
                'key' => 'site_logo_light',
                'value' => null,
                'type' => 'string',
                'group' => 'general',
                'label' => 'Light Mode Logo',
                'description' => 'The logo shown when the platform is in Light Mode.',
            ],
            [
                'key' => 'site_logo_dark',
                'value' => null,
                'type' => 'string',
                'group' => 'general',
                'label' => 'Dark Mode Logo',
                'description' => 'The logo shown when the platform is in Dark Mode.',
            ],
            [
                'key' => 'site_favicon',
                'value' => '/favicon.ico',
                'type' => 'string',
                'group' => 'general',
                'label' => 'Platform Favicon',
                'description' => 'Browser tab icon.',
            ],
            [
                'key' => 'support_email',
                'value' => 'support@a27global.com',
                'type' => 'string',
                'group' => 'general',
                'label' => 'Support Email',
                'description' => 'Contact email for user support inquiries.',
            ],
            [
                'key' => 'site_description',
                'value' => 'Unified platform for recruitment, real estate, and professional services.',
                'type' => 'string',
                'group' => 'general',
                'label' => 'Site Description',
                'description' => 'Meta description for SEO and sharing.',
            ],

            // System Settings
            [
                'key' => 'maintenance_mode',
                'value' => '0',
                'type' => 'boolean',
                'group' => 'system',
                'label' => 'Maintenance Mode',
                'description' => 'Disable all public-facing services.',
            ],
            [
                'key' => 'enable_registration',
                'value' => '1',
                'type' => 'boolean',
                'group' => 'system',
                'label' => 'Allow Registration',
                'description' => 'Allow new users to create accounts.',
            ],
            [
                'key' => 'app_debug',
                'value' => '1',
                'type' => 'boolean',
                'group' => 'system',
                'label' => 'App Debug Mode',
                'description' => 'Show detailed error messages. Disable in production for security.',
            ],

            // Feature Flags
            [
                'key' => 'enable_recruitment',
                'value' => '1',
                'type' => 'boolean',
                'group' => 'features',
                'label' => 'Job Board & Recruitment',
                'description' => 'Enable the recruitment module.',
            ],
            [
                'key' => 'enable_cleaning',
                'value' => '1',
                'type' => 'boolean',
                'group' => 'features',
                'label' => 'Cleaning Services',
                'description' => 'Enable the cleaning services module.',
            ],
            [
                'key' => 'enable_real_estate',
                'value' => '1',
                'type' => 'boolean',
                'group' => 'features',
                'label' => 'Real Estate',
                'description' => 'Enable the real estate listings module.',
            ],
            [
                'key' => 'enable_ecommerce',
                'value' => '1',
                'type' => 'boolean',
                'group' => 'features',
                'label' => 'Ecommerce',
                'description' => 'Enable the ecommerce marketplace module.',
            ],
            [
                'key' => 'enable_interior_design',
                'value' => '1',
                'type' => 'boolean',
                'group' => 'features',
                'label' => 'Interior Design',
                'description' => 'Enable the interior design module.',
            ],
            [
                'key' => 'enable_finance',
                'value' => '0',
                'type' => 'boolean',
                'group' => 'features',
                'label' => 'Finance & Payments',
                'description' => 'Enable platform-wide payment and financial tracking.',
            ],

            // Production Email Settings
            [
                'key' => 'mail_driver',
                'value' => 'smtp',
                'type' => 'string',
                'group' => 'email',
                'label' => 'Mail Driver',
                'description' => 'The mail driver to use (smtp, resend, log).',
            ],
            [
                'key' => 'mail_host',
                'value' => 'smtp.mailtrap.io',
                'type' => 'string',
                'group' => 'email',
                'label' => 'SMTP Host',
                'description' => 'The host of your SMTP server.',
            ],
            [
                'key' => 'mail_port',
                'value' => '2525',
                'type' => 'integer',
                'group' => 'email',
                'label' => 'SMTP Port',
                'description' => 'The port of your SMTP server (e.g. 587, 2525).',
            ],
            [
                'key' => 'mail_username',
                'value' => '',
                'type' => 'string',
                'group' => 'email',
                'label' => 'SMTP Username',
                'description' => 'Username for SMTP authentication.',
            ],
            [
                'key' => 'mail_password',
                'value' => '',
                'type' => 'string',
                'group' => 'email',
                'label' => 'SMTP Password',
                'description' => 'Password for SMTP authentication.',
            ],
            [
                'key' => 'mail_encryption',
                'value' => 'tls',
                'type' => 'string',
                'group' => 'email',
                'label' => 'Encryption',
                'description' => 'Encryption protocol (tls, ssl, or null).',
            ],
            [
                'key' => 'mail_from_address',
                'value' => 'hello@example.com',
                'type' => 'string',
                'group' => 'email',
                'label' => 'From Address',
                'description' => 'Default email address for outgoing mail.',
            ],
            [
                'key' => 'mail_from_name',
                'value' => 'A27 Global',
                'type' => 'string',
                'group' => 'email',
                'label' => 'From Name',
                'description' => 'Default sender name.',
            ],

            // File Management Settings
            [
                'key' => 'max_file_size',
                'value' => '10240', // 10MB in KB
                'type' => 'integer',
                'group' => 'system',
                'label' => 'Maximum File Size (KB)',
                'description' => 'The maximum size allowed for uploaded files in Kilobytes.',
            ],
            [
                'key' => 'allowed_file_types',
                'value' => 'image/png,image/jpeg,image/gif,image/webp,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/csv',
                'type' => 'string',
                'group' => 'system',
                'label' => 'Allowed File Types',
                'description' => 'Comma-separated list of allowed MIME types (e.g., image/png, image/jpeg, application/pdf).',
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
