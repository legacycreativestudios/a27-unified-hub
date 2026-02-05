<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\UserProfile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;
use PHPUnit\Framework\Attributes\Test;

class RemediationVerificationTest extends TestCase
{
    // use RefreshDatabase; // Be careful with this on a dev env, maybe just create/delete

    #[Test]
    public function test_invite_user_is_secure()
    {
        $admin = User::firstWhere('role', 'admin');
        if (!$admin) {
            $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        }

        $email = 'test_invite_' . time() . '@example.com';

        $response = $this->actingAs($admin)
            ->postJson('/api/admin/users/invite', [
                'email' => $email,
                'role' => 'user',
                'account_type' => 'individual',
                'name' => 'Test Invitee'
            ]);

        $response->assertStatus(201);
        
        // Security check: debug_link should NOT be in response
        $response->assertJsonMissing(['debug_link']);
        $response->assertJsonStructure(['message', 'user']);

        // Logic check: email_verified_at should be null
        $user = User::where('email', $email)->first();
        $this->assertNotNull($user);
        $this->assertNull($user->email_verified_at);
        $this->assertEquals('user', $user->role);
        
        // Cleanup
        $user->forceDelete();
    }

    #[Test]
    public function test_resend_invite_works()
    {
        $admin = User::firstWhere('role', 'admin');
        if (!$admin) {
            $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        }

        // Create a dummy unverified user
        $user = User::create([
            'name' => 'Resend Test',
            'email' => 'resend_' . time() . '@example.com',
            'password' => bcrypt('password'),
            'role' => 'user',
            'account_type' => 'individual',
            'is_active' => true,
        ]);

        $response = $this->actingAs($admin)
            ->postJson("/api/admin/users/{$user->id}/resend-invite");

        $response->assertStatus(200);
        $response->assertJsonFragment(['message' => 'Invitation resent successfully']);

        // Cleanup
        $user->forceDelete();
    }

    #[Test]
    public function test_admin_middleware_blocks_unauthorized_access()
    {
        // Create user with 'user' role (not admin/staff)
        $user = User::factory()->create(['role' => 'user']);

        $response = $this->actingAs($user)
            ->getJson('/api/admin/stats');

        // Should be 403 Forbidden
        $response->assertStatus(403);

        $user->delete();
    }

    #[Test]
    public function test_user_observer_creates_profile()
    {
        $email = 'observer_test_' . time() . '@example.com';
        
        // Manually create user (simulating registration or other creation methods)
        // We use the eloquent model to trigger the observer
        $user = User::create([
            'name' => 'Observer Test',
            'email' => $email,
            'password' => bcrypt('password'),
            'role' => 'user',
            'account_type' => 'individual',
            'is_active' => true,
        ]);

        // Check if profile exists
        $this->assertNotNull($user->profile);
        $this->assertEquals('Nigeria', $user->profile->country);

        // Cleanup
        $user->profile->delete();
        $user->forceDelete();
    }
}
