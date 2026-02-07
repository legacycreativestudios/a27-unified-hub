<?php
 
 namespace Tests\Feature;
 
 use App\Models\User;
 use App\Models\JobListing;
 use Illuminate\Foundation\Testing\RefreshDatabase;
 use Tests\TestCase;
 use PHPUnit\Framework\Attributes\Test;
 
 class RecruitmentDraftTest extends TestCase
 {
     #[Test]
     public function test_can_create_job_draft_with_null_fields()
     {
         $admin = User::where('role', 'admin')->first();
         if (!$admin) {
             $admin = User::factory()->create(['role' => 'admin', 'account_type' => 'individual']);
         }
 
         $response = $this->actingAs($admin)
             ->postJson('/api/jobs', [
                 'title' => 'Draft Job Test',
                 'status' => 'draft',
                 'job_type' => null,
                 'experience_level' => null,
                 'location' => null,
                 'description' => null,
             ]);
 
         $response->assertStatus(201);
         $this->assertDatabaseHas('job_listings', [
             'title' => 'Draft Job Test',
             'status' => 'draft',
             'job_type' => null,
         ]);
         
         $jobId = $response->json('job.id');
         
         // Verify retrieval
         $getResponse = $this->actingAs($admin)
             ->getJson("/api/jobs/{$jobId}");
             
         $getResponse->assertStatus(200);
         $getResponse->assertJsonPath('job.job_type', null);
     }
 
     #[Test]
     public function test_recruitment_dashboard_stats_handles_unauthenticated()
     {
         // The controller was crashing on Auth::user()->isCompany()
         // This test verifies the fix I implemented
         $response = $this->getJson('/api/recruitment/stats');
         
         // Should return 401 or handle gracefully, but NOT 500
         $this->assertNotEquals(500, $response->getStatusCode());
     }
 }
