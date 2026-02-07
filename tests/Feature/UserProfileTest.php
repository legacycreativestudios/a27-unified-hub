<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\UserProfile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserProfileTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test profile update handles both individual and organization fields.
     */
    public function test_user_can_update_profile()
    {
        $user = User::factory()->create([
            'account_type' => 'company',
            'role' => 'user',
        ]);

        $profileData = [
            'phone' => '1234567890',
            'address' => '123 Test St',
            'city' => 'Lagos',
            'state' => 'Lagos',
            'country' => 'Nigeria',
            'company_name' => 'Test Corp Updated',
            'company_registration' => 'RC123456',
            'industry' => 'Technology',
            'company_size' => '11-50',
            'company_description' => 'A test company description.',
        ];

        $response = $this->actingAs($user)
            ->putJson('/api/profile', $profileData);

        $response->assertStatus(200)
            ->assertJsonPath('message', 'Profile updated successfully');

        $this->assertDatabaseHas('user_profiles', [
            'user_id' => $user->id,
            'phone' => '1234567890',
            'company_registration' => 'RC123456',
        ]);

        $this->assertEquals('Test Corp Updated', $user->fresh()->company_name);
    }

    /**
     * Test verification status logic in profile.
     */
    public function test_user_can_request_upgrade_to_company()
    {
        $user = User::factory()->create([
            'account_type' => 'individual',
            'role' => 'user',
            'verification_status' => 'unverified',
        ]);

        // Mock Admin for notification
        User::factory()->create(['role' => 'admin']);

        $upgradeData = [
            'company_name' => 'Requested Company Ltd',
            'company_registration' => 'RC999888',
            'industry' => 'Finance',
            'company_description' => 'Upgrading...',
        ];

        $response = $this->actingAs($user)
            ->postJson('/api/profile/upgrade', $upgradeData);

        $response->assertStatus(200);
        
        $user->refresh();
        $this->assertEquals('pending', $user->verification_status);
        $this->assertEquals('Requested Company Ltd', $user->company_name);
        $this->assertNotNull($user->upgrade_requested_at);
    }
}
