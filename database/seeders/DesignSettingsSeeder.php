<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class DesignSettingsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $designSettings = [
            [
                'key' => 'nav_config',
                'value' => json_encode([
                    'links' => [
                        ['name' => 'Home', 'href' => '/', 'type' => 'link'],
                        ['name' => 'Job Board', 'href' => '/jobs', 'type' => 'link'],
                        ['name' => 'About', 'href' => '/about', 'type' => 'link'],
                        ['name' => 'Contact', 'href' => '/contact', 'type' => 'link'],
                    ],
                    'quickLinks' => [
                        ['icon' => 'Briefcase', 'title' => 'Job Board', 'href' => '/jobs', 'description' => 'Browse latest career opportunities'],
                    ],
                    'cta' => ['text' => 'Get Started', 'href' => '/register'],
                ]),
                'type' => 'json',
                'group' => 'design',
                'label' => 'Navbar Configuration',
            ],
            [
                'key' => 'footer_config',
                'value' => json_encode([
                    'description' => 'The premier recruitment platform connecting top talent with industry-leading organizations.',
                    'email' => 'hello@a27global.com',
                    'phone' => '+234 800 A27 GLOBAL',
                    'address' => 'Lagos, Nigeria | London, UK',
                    'socials' => [
                        ['platform' => 'twitter', 'url' => '#'],
                        ['platform' => 'instagram', 'url' => '#'],
                        ['platform' => 'linkedin', 'url' => '#'],
                    ],
                ]),
                'type' => 'json',
                'group' => 'design',
                'label' => 'Footer Configuration',
            ],
            [
                'key' => 'heroes_config',
                'value' => json_encode([
                    'index' => [
                        'badge' => 'A27 Global Services',
                        'title' => 'Your Premier Talent Hub',
                        'subtitle' => 'Certainty in recruitment and career advancement. The premier ecosystem for hiring and talent discovery.',
                        'bgImage' => 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=2069',
                        'cta1' => ['text' => 'Explore Jobs', 'href' => '/jobs'],
                        'cta2' => ['text' => 'Post a Job', 'href' => '/dashboard/recruitment/jobs/new'],
                    ],
                    'recruitment' => [
                        'badge' => 'Talent Acquisition',
                        'title' => 'Build Your High-Impact Team',
                        'subtitle' => 'discreet recruitment for executive and specialized roles.',
                        'bgImage' => 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&q=80&w=2070',
                        'cta1' => ['text' => 'Post a Job', 'href' => '/dashboard/recruitment/jobs/new'],
                        'cta2' => ['text' => 'Find Work', 'href' => '/jobs'],
                    ],
                ]),
                'type' => 'json',
                'group' => 'design',
                'label' => 'Hero Sections Configuration',
            ],
            [
                'key' => 'sliders_config',
                'value' => json_encode([
                    'social_proof' => [
                        'stats' => [
                            ['label' => 'Successful Placements', 'value' => '150+'],
                            ['label' => 'Active Job Listings', 'value' => '500+'],
                            ['label' => 'Client Retention', 'value' => '99%'],
                        ],
                        'industries' => ['FinTech', 'Engineering', 'Logistics', 'Healthcare', 'Software'],
                    ],
                    'testimonials' => [
                        ['name' => 'Sarah J.', 'role' => 'Property Owner', 'content' => 'A27 managed my Lagos portfolio with absolute transparency and high returns.'],
                        ['name' => 'David O.', 'role' => 'Tech CEO', 'content' => 'The recruitment team found us a CTO in record time. Truly professional.'],
                    ],
                    'recommended_jobs' => [
                        'title' => 'Top Opportunities For You 🌟',
                        'subtitle' => 'Curated based on your profile and market demand.',
                    ],
                ]),
                'type' => 'json',
                'group' => 'design',
                'label' => 'Sliders & Social Proof Content',
            ],
            [
                'key' => 'services_config',
                'value' => json_encode([
                    [
                        'id' => 'recruitment',
                        'icon' => 'Briefcase',
                        'title' => 'Discreet Recruitment',
                        'description' => 'We source and vet high-impact talent for leading organizations across Africa and Europe.',
                        'features' => ['Executive Search', 'Staffing Solutions', 'Vetting Protocols'],
                    ],

                ]),
                'type' => 'json',
                'group' => 'design',
                'label' => 'Home Services Configuration',
            ],
        ];

        foreach ($designSettings as $setting) {
            Setting::firstOrCreate(
                ['key' => $setting['key']],
                $setting
            );
        }
    }
}
