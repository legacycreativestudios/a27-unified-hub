<?php

namespace Tests\Feature;

use App\Models\Property;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RealEstatePublicTest extends TestCase
{
    public function test_honeypot_silently_blocks_spam_inquiry(): void
    {
        $property = Property::first();
        $user = User::factory()->create(['phone' => '1234567890']);

        if (!$property) {
            $this->markTestSkipped('No property found to test inquiry');
            return;
        }

        $response = $this->actingAs($user)
            ->postJson("/api/properties/{$property->id}/inquire", [
                'message' => 'This is a spam inquiry',
                'preferred_contact' => 'email',
                '_hp_name' => 'Bot Name', // Honeypot field filled
            ]);

        $response->assertStatus(200)
            ->assertJson(['message' => 'Your inquiry has been sent successfully']);

        // Verify that NO inquiry was actually created in the database
        $this->assertDatabaseMissing('property_inquiries', [
            'message' => 'This is a spam inquiry',
            'user_id' => $user->id,
        ]);
    }

    public function test_honeypot_silently_blocks_spam_viewing(): void
    {
        $property = Property::first();
        $user = User::factory()->create(['phone' => '1234567890']);

        if (!$property) {
            $this->markTestSkipped('No property found to test viewing');
            return;
        }

        $response = $this->actingAs($user)
            ->postJson("/api/properties/{$property->id}/schedule-viewing", [
                'date' => now()->addDays(2)->toDateString(),
                'time' => '10:00 AM',
                'notes' => 'Spam viewing request',
                '_hp_name' => 'Bot Name', // Honeypot field filled
            ]);

        $response->assertStatus(200)
            ->assertJson(['message' => 'Viewing request sent successfully!']);

        // Verify that NO viewing was created
        $this->assertDatabaseMissing('property_viewings', [
            'user_notes' => 'Spam viewing request',
            'user_id' => $user->id,
        ]);
    }
}
