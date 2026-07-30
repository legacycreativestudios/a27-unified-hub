<?php

namespace Tests\Feature;

use App\Models\PendingRegistration;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthRegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register_with_activation_link_flow(): void
    {
        \Illuminate\Support\Facades\Notification::fake();

        // 1. Ensure a user exists so registration isn't in first-user bypass mode
        User::factory()->create();

        $email = 'activation@example.com';

        // 2. Send activation OTP/link
        $response = $this->postJson('/api/register/send-otp', [
            'name' => 'Activation User',
            'email' => $email,
            'phone' => '+1234567890',
            'password' => 'A27RegTestPassword123!',
            'password_confirmation' => 'A27RegTestPassword123!',
            'account_type' => 'individual',
        ]);

        $response->assertStatus(200)
            ->assertJson(['message' => 'Verification link sent to your email.']);

        $pending = PendingRegistration::where('email', $email)->first();
        $this->assertNotNull($pending);
        $token = $pending->otp;

        // 3. Verify activation link / token
        $response = $this->postJson('/api/register/verify-otp', [
            'email' => $email,
            'otp' => $token,
        ]);

        $response->assertStatus(201)
            ->assertJson(['message' => 'Registration successful'])
            ->assertJsonStructure(['user', 'token', 'auto_logged_in']);

        $this->assertDatabaseHas('users', [
            'email' => $email,
            'name' => 'Activation User',
            'account_type' => 'individual',
        ]);

        $this->assertDatabaseMissing('pending_registrations', [
            'email' => $email,
        ]);
    }

    public function test_already_registered_user_returns_already_active_response(): void
    {
        // 1. Create a user representing an already completed registration
        $email = 'already@example.com';
        User::factory()->create([
            'email' => $email,
            'is_active' => true,
        ]);

        // 2. Verify with the same email and a token
        $response = $this->postJson('/api/register/verify-otp', [
            'email' => $email,
            'otp' => 'some_used_or_expired_token',
        ]);

        // 3. Assert response is 200 OK and indicates the account is already active
        $response->assertStatus(200)
            ->assertJson([
                'already_active' => true,
                'message' => 'Account is already active. Redirecting to login...',
            ]);
    }

    public function test_user_can_register_with_legacy_token_flow(): void
    {
        \Illuminate\Support\Facades\Notification::fake();

        User::factory()->create();

        $email = 'legacy@example.com';
        $otp = 'plain_hex_activation_token_12345';

        // Manually create pending registration without registration_data (legacy flow)
        PendingRegistration::create([
            'email' => $email,
            'otp' => $otp,
            'expires_at' => now()->addMinutes(30),
        ]);

        // Verify OTP
        $response = $this->postJson('/api/register/verify-otp', [
            'email' => $email,
            'otp' => $otp,
        ]);

        $response->assertStatus(200)
            ->assertJsonStructure(['message', 'registration_token']);

        $registrationToken = $response->json('registration_token');

        // Complete registration using token
        $response = $this->postJson('/api/register', [
            'name' => 'Legacy User',
            'email' => $email,
            'password' => 'A27RegTestPassword123!',
            'password_confirmation' => 'A27RegTestPassword123!',
            'account_type' => 'individual',
            'registration_token' => $registrationToken,
        ]);

        $response->assertStatus(201)
            ->assertJson(['message' => 'Registration successful'])
            ->assertJsonStructure(['user', 'token']);

        $this->assertDatabaseHas('users', [
            'email' => $email,
            'name' => 'Legacy User',
        ]);
    }

    public function test_registration_fails_without_token_if_users_exist(): void
    {
        \Illuminate\Support\Facades\Notification::fake();

        // Ensure a user exists
        User::factory()->create();

        $response = $this->postJson('/api/register', [
            'name' => 'Unverified User',
            'email' => 'unverified@example.com',
            'password' => 'Password123!',
            'password_confirmation' => 'Password123!',
            'account_type' => 'individual',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['registration_token']);
    }

    public function test_company_registration_requires_company_name(): void
    {
        \Illuminate\Support\Facades\Notification::fake();

        $response = $this->postJson('/api/register/send-otp', [
            'name' => 'Company User',
            'email' => 'company@example.com',
            'phone' => '+1234567890',
            'password' => 'A27RegTestPassword123!',
            'password_confirmation' => 'A27RegTestPassword123!',
            'account_type' => 'company',
            // Missing company_name
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['company_name']);
    }

    public function test_registration_fails_with_weak_password(): void
    {
        \Illuminate\Support\Facades\Notification::fake();

        $response = $this->postJson('/api/register/send-otp', [
            'name' => 'Weak User',
            'email' => 'weak@example.com',
            'phone' => '+1234567890',
            'password' => 'simple',
            'password_confirmation' => 'simple',
            'account_type' => 'individual',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['password']);
    }

    public function test_registration_fails_if_email_already_exists(): void
    {
        \Illuminate\Support\Facades\Notification::fake();

        User::factory()->create(['email' => 'existing@example.com']);

        $response = $this->postJson('/api/register/send-otp', [
            'name' => 'Duplicate User',
            'email' => 'existing@example.com',
            'phone' => '+1234567890',
            'password' => 'A27RegTestPassword123!',
            'password_confirmation' => 'A27RegTestPassword123!',
            'account_type' => 'individual',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['email']);
    }
}
