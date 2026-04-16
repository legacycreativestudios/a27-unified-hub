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
                        ['name' => 'Services', 'href' => '#services', 'type' => 'dropdown', 'items' => 'services'],
                        ['name' => 'Quicklinks', 'href' => '#', 'type' => 'dropdown', 'items' => 'quicklinks'],
                        ['name' => 'About', 'href' => '/about', 'type' => 'link'],
                        ['name' => 'Contact', 'href' => '/contact', 'type' => 'link'],
                    ],
                    'quickLinks' => [
                        ['icon' => 'Briefcase', 'title' => 'Job Board', 'href' => '/jobs', 'description' => 'Browse latest career opportunities'],
                        ['icon' => 'Home', 'title' => 'Real Estate', 'href' => '/real-estate/properties', 'description' => 'Find your dream property'],
                        ['icon' => 'Sparkles', 'title' => 'Cleaning', 'href' => '/services/cleaning', 'description' => 'Professional cleaning services'],
                        ['icon' => 'Paintbrush', 'title' => 'Interior Design', 'href' => '/services/interior-design', 'description' => 'Atmospheric engineering'],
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
                    'description' => 'Providing premium global services across recruitment, real estate, and professional maintenance.',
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
                        'badge' => 'Premium Global Services',
                        'title' => 'Your Partner in Excellence',
                        'subtitle' => 'Integrated solutions for Recruitment, Real Estate, and Specialized Services.',
                        'bgImage' => 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=2069',
                        'cta1' => ['text' => 'Explore Services', 'href' => '#services'],
                        'cta2' => ['text' => 'Our Portfolio', 'href' => '/real-estate/listings'],
                    ],
                    'real-estate' => [
                        'badge' => 'Exclusive Property',
                        'title' => 'Invest with Absolute Certainty',
                        'subtitle' => 'Institutional-grade real estate acquisition and management.',
                        'bgImage' => 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=2070',
                        'cta1' => ['text' => 'View Portfolio', 'href' => '#portfolio'],
                    ],
                    'cleaning' => [
                        'badge' => 'Pristine Standards',
                        'title' => 'Micro-Level Maintenance',
                        'subtitle' => 'Professional cleaning services for high-value properties.',
                        'bgImage' => 'https://images.unsplash.com/photo-1581578731548-c64695cc6954?auto=format&fit=crop&q=80&w=2070',
                        'cta1' => ['text' => 'Book a Service', 'href' => '/contact'],
                    ],
                    'recruitment' => [
                        'badge' => 'Talent Acquisition',
                        'title' => 'Build Your High-Impact Team',
                        'subtitle' => 'discreet recruitment for executive and specialized roles.',
                        'bgImage' => 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&q=80&w=2070',
                        'cta1' => ['text' => 'Post a Job', 'href' => '/dashboard/recruitment/jobs/new'],
                        'cta2' => ['text' => 'Find Work', 'href' => '/jobs'],
                    ],
                    'interior-design' => [
                        'badge' => 'Atmospheric Engineering',
                        'title' => 'Spaces Defined by Purpose',
                        'subtitle' => 'End-to-end luxury interior design and logistics.',
                        'bgImage' => 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=2000',
                        'cta1' => ['text' => 'Get a Quote', 'href' => '/contact'],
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
                            ['label' => 'Assets Under Management', 'value' => '$50M+'],
                            ['label' => 'Client Retention', 'value' => '99%'],
                        ],
                        'industries' => ['FinTech', 'Real Estate', 'Logistics', 'Energy', 'Luxury Retail'],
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
                    [
                        'id' => 'real-estate',
                        'icon' => 'Home',
                        'title' => 'Property Investment',
                        'description' => 'Data-driven real estate acquisition and institutional-grade asset management.',
                        'features' => ['Portfolio Mgmt', 'Due Diligence', 'Acquisition'],
                    ],
                    [
                        'id' => 'cleaning',
                        'icon' => 'Sparkles',
                        'title' => 'Premium Cleaning',
                        'description' => 'Specialized maintenance and hygiene solutions for residential and commercial spaces.',
                        'features' => ['Post-Construction', 'Deep Cleaning', 'Janitorial'],
                    ],
                    [
                        'id' => 'interior-design',
                        'icon' => 'Paintbrush',
                        'title' => 'Interior Logistics',
                        'description' => 'Atmospheric engineering and turn-key interior solutions for discerning clients.',
                        'features' => ['Space Planning', 'Procurement', 'Installation'],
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
