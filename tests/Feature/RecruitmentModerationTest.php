<?php

namespace Tests\Feature;

use App\Models\JobListing;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class RecruitmentModerationTest extends TestCase
{
    use DatabaseTransactions;

    public function test_staff_can_approve_job()
    {
        $staff = User::factory()->create(['role' => 'staff', 'account_type' => 'individual']);
        $employer = User::factory()->create(['role' => 'user', 'account_type' => 'company']);

        $job = JobListing::factory()->create([
            'employer_id' => $employer->id,
            'status' => 'pending',
        ]);

        $response = $this->actingAs($staff)
            ->postJson("/api/staff/approve/job/{$job->id}");

        $response->assertStatus(200);
        $this->assertEquals('active', $job->fresh()->status);
    }

    public function test_staff_can_reject_job_with_reason()
    {
        $staff = User::factory()->create(['role' => 'staff', 'account_type' => 'individual']);
        $employer = User::factory()->create(['role' => 'user', 'account_type' => 'company']);

        $job = JobListing::factory()->create([
            'employer_id' => $employer->id,
            'status' => 'pending',
        ]);

        $reason = 'Missing salary information';
        $response = $this->actingAs($staff)
            ->postJson("/api/staff/reject/job/{$job->id}", [
                'reason' => $reason,
            ]);

        $response->assertStatus(200);
        $this->assertEquals('rejected', $job->fresh()->status);
        $this->assertEquals($reason, $job->fresh()->rejection_reason);
    }

    public function test_non_staff_cannot_moderate_jobs()
    {
        $user = User::factory()->create(['role' => 'user', 'account_type' => 'individual']);
        $employer = User::factory()->create(['role' => 'user', 'account_type' => 'company']);

        $job = JobListing::factory()->create([
            'employer_id' => $employer->id,
            'status' => 'pending',
        ]);

        $response = $this->actingAs($user)
            ->postJson("/api/staff/approve/job/{$job->id}");

        $response->assertStatus(403);
    }
}
