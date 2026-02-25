<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;
use App\Models\User;
use App\Models\JobListing;

class JobSortingTest extends TestCase
{
    use DatabaseTransactions;

    /** @test */
    public function jobs_are_sorted_by_latest_regardless_of_featured_status()
    {
        $employer = User::factory()->create([
            'role' => 'user', 
            'account_type' => 'company'
        ]);

        // Create first job (older) - featured
        $job1 = JobListing::factory()->create([
            'employer_id' => $employer->id,
            'title' => 'JOB_OLDER_FEATURED',
            'is_featured' => true,
            'status' => 'active',
            'created_at' => now()->subMinutes(10),
        ]);

        // Create second job (newer) - NOT featured
        $job2 = JobListing::factory()->create([
            'employer_id' => $employer->id,
            'title' => 'JOB_NEWER_REGULAR',
            'is_featured' => false,
            'status' => 'active',
            'created_at' => now(),
        ]);

        $response = $this->getJson('/api/jobs');

        $response->assertStatus(200);
        
        $jobs = $response->json('data');
        
        // Final sanity check on counts
        $this->assertGreaterThanOrEqual(2, count($jobs));

        // Let's find our specific jobs in the results
        $titles = collect($jobs)->pluck('title')->filter(function($title) {
            return in_array($title, ['JOB_OLDER_FEATURED', 'JOB_NEWER_REGULAR']);
        })->values();

        // If sorting is correct (latest first), NEWER_REGULAR should appear before OLDER_FEATURED
        $this->assertEquals('JOB_NEWER_REGULAR', $titles[0], "Expected newer job to appear before older featured job.");
        $this->assertEquals('JOB_OLDER_FEATURED', $titles[1]);
    }
}
