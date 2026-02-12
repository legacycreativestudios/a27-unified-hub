<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SeoSettingsSeeder extends Seeder
{
    public function run(): void
    {
        $pages = [
            [
                'key'   => 'seo_homepage',
                'label' => 'Homepage',
                'value' => [
                    'path'        => '/',
                    'title'       => 'A27 Global Services — Recruitment, Real Estate, Cleaning & Interior Design',
                    'description' => 'One integrated platform for recruitment, real estate, professional cleaning, and interior design services.',
                    'keywords'    => 'recruitment, real estate, cleaning services, interior design, Nigeria, jobs, property',
                    'og_image'    => '',
                    'is_system'   => true,
                ],
            ],
            [
                'key'   => 'seo_about',
                'label' => 'About Us',
                'value' => [
                    'path'        => '/about',
                    'title'       => 'About Us',
                    'description' => 'Learn about A27 Global Services, our mission, vision, and the team behind our integrated services platform.',
                    'keywords'    => 'about, A27 Global Services, mission, vision, team',
                    'og_image'    => '',
                    'is_system'   => true,
                ],
            ],
            [
                'key'   => 'seo_contact',
                'label' => 'Contact Us',
                'value' => [
                    'path'        => '/contact',
                    'title'       => 'Contact Us',
                    'description' => 'Get in touch with A27 Global Services. We are here to help with your recruitment, real estate, cleaning, and interior design needs.',
                    'keywords'    => 'contact, support, A27 Global Services, enquiry',
                    'og_image'    => '',
                    'is_system'   => true,
                ],
            ],
            [
                'key'   => 'seo_jobs',
                'label' => 'Job Listings',
                'value' => [
                    'path'        => '/jobs',
                    'title'       => 'Job Openings',
                    'description' => 'Browse the latest job openings across multiple industries. Apply now and take the next step in your career.',
                    'keywords'    => 'jobs, careers, vacancies, Nigeria jobs, recruitment',
                    'og_image'    => '',
                    'is_system'   => true,
                ],
            ],
            [
                'key'   => 'seo_recruitment',
                'label' => 'Recruitment Service',
                'value' => [
                    'path'        => '/services/recruitment',
                    'title'       => 'Recruitment & Executive Search',
                    'description' => 'Connecting top talent with exceptional companies through rigorous vetting, cultural fit analysis, and data-driven matching.',
                    'keywords'    => 'recruitment, executive search, talent acquisition, hiring, job placement, Nigeria recruitment agency',
                    'og_image'    => '',
                    'is_system'   => true,
                ],
            ],
            [
                'key'   => 'seo_real_estate',
                'label' => 'Real Estate Service',
                'value' => [
                    'path'        => '/services/real-estate',
                    'title'       => 'Real Estate & Property Investment',
                    'description' => 'Premium real estate services including property acquisition, management, and investment advisory.',
                    'keywords'    => 'real estate, property investment, property management, Nigeria real estate, luxury properties',
                    'og_image'    => '',
                    'is_system'   => true,
                ],
            ],
            [
                'key'   => 'seo_cleaning',
                'label' => 'Cleaning Service',
                'value' => [
                    'path'        => '/services/cleaning',
                    'title'       => 'Professional Cleaning Services',
                    'description' => 'Professional cleaning for homes and offices with verified professionals, smart scheduling, and quality audits.',
                    'keywords'    => 'cleaning services, professional cleaning, office cleaning, home cleaning, facility management',
                    'og_image'    => '',
                    'is_system'   => true,
                ],
            ],
            [
                'key'   => 'seo_interior_design',
                'label' => 'Interior Design Service',
                'value' => [
                    'path'        => '/services/interior-design',
                    'title'       => 'Interior Design Services',
                    'description' => 'Transform your space with professional interior design from technical concepts to global procurement and end-to-end project delivery.',
                    'keywords'    => 'interior design, space planning, residential design, commercial design, hospitality design',
                    'og_image'    => '',
                    'is_system'   => true,
                ],
            ],
            [
                'key'   => 'seo_ecommerce',
                'label' => 'E-Commerce',
                'value' => [
                    'path'        => '/services/ecommerce',
                    'title'       => 'E-Commerce — Coming Soon',
                    'description' => 'A27 Global Services is curating a premium marketplace for fashion, art, and technology.',
                    'keywords'    => 'ecommerce, premium marketplace, fashion, art, technology',
                    'og_image'    => '',
                    'is_system'   => true,
                ],
            ],
            [
                'key'   => 'seo_properties',
                'label' => 'Browse Properties',
                'value' => [
                    'path'        => '/real-estate/properties',
                    'title'       => 'Browse Properties',
                    'description' => 'Explore verified property listings. Browse luxury homes, apartments, commercial spaces, and land for sale or rent.',
                    'keywords'    => 'properties for sale, properties for rent, Nigeria properties, luxury homes, verified listings',
                    'og_image'    => '',
                    'is_system'   => true,
                ],
            ],
            [
                'key'   => 'seo_help',
                'label' => 'Help Center',
                'value' => [
                    'path'        => '/help',
                    'title'       => 'Help Center',
                    'description' => 'Find answers to common questions about our recruitment, real estate, cleaning, and interior design services.',
                    'keywords'    => 'help, FAQ, support, A27 Global Services',
                    'og_image'    => '',
                    'is_system'   => true,
                ],
            ],
            [
                'key'   => 'seo_privacy',
                'label' => 'Privacy Policy',
                'value' => [
                    'path'        => '/privacy',
                    'title'       => 'Privacy Policy',
                    'description' => 'Read how A27 Global Services collects, uses, and protects your personal data.',
                    'keywords'    => 'privacy policy, data protection, GDPR',
                    'og_image'    => '',
                    'is_system'   => true,
                ],
            ],
            [
                'key'   => 'seo_terms',
                'label' => 'Terms of Service',
                'value' => [
                    'path'        => '/terms',
                    'title'       => 'Terms of Service',
                    'description' => 'Review the terms and conditions governing use of the A27 Global Services platform.',
                    'keywords'    => 'terms of service, terms and conditions, legal',
                    'og_image'    => '',
                    'is_system'   => true,
                ],
            ],
            [
                'key'   => 'seo_cookies',
                'label' => 'Cookie Policy',
                'value' => [
                    'path'        => '/cookies',
                    'title'       => 'Cookie Policy',
                    'description' => 'Learn how A27 Global Services uses cookies and how you can manage your preferences.',
                    'keywords'    => 'cookie policy, cookies, tracking, preferences',
                    'og_image'    => '',
                    'is_system'   => true,
                ],
            ],
        ];

        foreach ($pages as $page) {
            Setting::updateOrCreate(
                ['key' => $page['key']],
                [
                    'value'       => json_encode($page['value']),
                    'type'        => 'json',
                    'group'       => 'seo',
                    'label'       => $page['label'],
                    'description' => 'SEO metadata for the ' . $page['label'] . ' page',
                ]
            );
        }

        // Google Analytics Measurement ID
        Setting::updateOrCreate(
            ['key' => 'ga_measurement_id'],
            [
                'value'       => '',
                'type'        => 'string',
                'group'       => 'analytics',
                'label'       => 'Google Analytics Measurement ID',
                'description' => 'GA4 Measurement ID (e.g. G-XXXXXXXXXX)',
            ]
        );
    }
}
