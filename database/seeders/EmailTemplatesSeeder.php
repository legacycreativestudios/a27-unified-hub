<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\EmailTemplate;

class EmailTemplatesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $templates = [
            [
                'key' => 'welcome_email',
                'subject' => 'Welcome to {{ site_name }}!',
                'body_html' => '<h1>Welcome, {{ name }}!</h1><p>We are excited to have you on board.</p><p>Regards,<br>{{ site_name }} Team</p>',
                'variables' => json_encode(['name' => 'User Name', 'site_name' => 'Platform Name']),
            ],
            [
                'key' => 'user_invite',
                'subject' => 'You have been invited to {{ site_name }}',
                'body_html' => '<h1>Hello!</h1><p>You have been invited to join {{ site_name }}.</p><p>Click here to accept: <a href="{{ invite_url }}">Accept Invitation</a></p>',
                'variables' => json_encode(['site_name' => 'Platform Name', 'invite_url' => 'Invitation Link']),
            ],
            [
                'key' => 'reset_password',
                'subject' => 'Reset Password Notification',
                'body_html' => '<h1>Hello!</h1><p>You are receiving this email because we received a password reset request for your account.</p><p><a href="{{ reset_url }}">Reset Password</a></p><p>If you did not request a password reset, no further action is required.</p>',
                'variables' => json_encode(['reset_url' => 'Reset Link']),
            ],
        ];

        foreach ($templates as $template) {
            EmailTemplate::updateOrCreate(
                ['key' => $template['key']],
                $template
            );
        }
    }
}
