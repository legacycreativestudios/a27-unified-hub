<?php

namespace Tests\Feature;

use App\Models\Property;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PropertyApiTest extends TestCase
{
    // Removed RefreshDatabase to avoid SQLite migration issues in this env

    public function test_can_list_properties(): void
    {
        $response = $this->getJson('/api/properties');

        $response->assertStatus(200);
        // Ensure data is an array
        $this->assertIsArray($response->json('data'));
    }

    public function test_listing_types_return_short_let(): void
    {
        $response = $this->getJson('/api/properties/types');

        $response->assertStatus(200)
            ->assertJsonPath('property_types.apartment', 'Apartment')
            ->assertJsonPath('listing_types.short_let', 'Short Let');
    }
}
