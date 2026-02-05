<?php

namespace Database\Seeders;

use App\Models\RecruitmentPlan;
use Illuminate\Database\Seeder;

class RecruitmentPlanSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $plans = [
            [
                'name' => 'Free',
                'slug' => 'free',
                'description' => 'Get started with basic hiring tools.',
                'price' => 0,
                'duration_days' => 7,
                'job_limit' => 1,
                'featured_limit' => 0,
                'features' => [
                    'Post 1 active job',
                    '7 days visibility',
                    'Basic candidate management'
                ],
                'sort_order' => 0,
            ],
            [
                'name' => 'Starter',
                'slug' => 'starter',
                'description' => 'Perfect for small businesses hiring occasionally.',
                'price' => 25000,
                'duration_days' => 30,
                'job_limit' => 3,
                'featured_limit' => 0,
                'features' => [
                    'Post up to 3 jobs',
                    '30 days visibility',
                    'Standard support'
                ],
                'sort_order' => 1,
            ],
            [
                'name' => 'Growth',
                'slug' => 'growth',
                'description' => 'For growing teams with regular hiring needs.',
                'price' => 60000,
                'duration_days' => 30,
                'job_limit' => 10,
                'featured_limit' => 2,
                'features' => [
                    'Post up to 10 jobs',
                    'Include 2 featured jobs',
                    'Priority support',
                    'Social media sharing'
                ],
                'sort_order' => 2,
            ],
            [
                'name' => 'Enterprise',
                'slug' => 'enterprise',
                'description' => 'Unlimited hiring for large organizations.',
                'price' => 150000,
                'duration_days' => 30,
                'job_limit' => -1, // Unlimited
                'featured_limit' => 5,
                'features' => [
                    'Unlimited job posts',
                    'Include 5 featured jobs',
                    'Dedicated account manager',
                    'Top placement in search'
                ],
                'sort_order' => 3,
            ],
        ];

        foreach ($plans as $plan) {
            RecruitmentPlan::updateOrCreate(
                ['slug' => $plan['slug']],
                $plan
            );
        }
    }
}
