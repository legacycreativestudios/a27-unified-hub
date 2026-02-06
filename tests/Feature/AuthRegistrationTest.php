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

    public function test_user_can_register_with_otp_flow(): void
    {
        \Illuminate\Support\Facades\Notification::fake();

        // 1. Ensure a user exists so OTP is required
        User::factory()->create();

        $email = 'test@example.com';

        // 2. Send OTP
        $response = $this->postJson('/api/register/send-otp', [
            'email' => $email,
        ]);

        $response->assertStatus(200)
            ->assertJson(['message' => 'Verification code sent to your email.']);

        $this->assertDatabaseHas('pending_registrations', [
            'email' => $email,
        ]);

        // 3. Get OTP from DB (since we can't read emails in test easily)
        // Note: The OTP is hashed in the DB, so we'd need to mock the RNG or just check the record exists.
        // However, the verifyOTP method uses Hash::check. 
        // For testing purposes, let's manually update the record with a known OTP if needed, 
        // or just mock the random generator.
        
        // Actually, let's just find the record and update the OTP to something known
        $pending = PendingRegistration::where('email', $email)->first();
        $otp = '123456';
        $pending->update(['otp' => Hash::make($otp)]);

        // 4. Verify OTP
        $response = $this->postJson('/api/register/verify-otp', [
            'email' => $email,
            'otp' => $otp,
        ]);

        $response->assertStatus(200)
            ->assertJsonStructure(['message', 'registration_token']);

        $registrationToken = $response->json('registration_token');

        // 5. Register
        $response = $this->postJson('/api/register', [
            'name' => 'Test User',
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
            'name' => 'Test User',
        ]);
        
        $this->assertDatabaseMissing('pending_registrations', [
            'email' => $email,
        ]);
    }

    public function test_registration_fails_without_token_if_users_exist(): void
    {
        \Illuminate\Support\Facades\Notification::fake();

        // Ensure a user exists
        User::factory()->create();

        $response = $this->postJson('/api/register', [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'Password123!',
            'password_confirmation' => 'Password123!',
            'account_type' => 'individual',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['registration_token']);
    }
}
