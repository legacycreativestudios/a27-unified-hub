<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\User;
use App\Models\Setting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;

class SeoFeatureTest extends TestCase
{
    // We don't use RefreshDatabase here to avoid wiping the user's local dev DB, 
    // instead we'll clean up after ourselves.
    
    protected User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        
        // Find or create an admin for testing
        $this->admin = User::where('role', 'admin')->first() ?? User::factory()->create(['role' => 'admin']);
        
        Cache::flush();
    }

    /** @test */
    public function an_admin_can_create_a_custom_seo_entry()
    {
        $path = '/test-automation-page-' . uniqid();
        
        $response = $this->actingAs($this->admin)->postJson('/api/admin/settings/seo', [
            'path' => $path,
            'title' => 'Automation Test Title',
            'description' => 'Automation Test Description',
            'keywords' => 'test, automation',
        ]);

        $response->assertStatus(201)
                 ->assertJsonPath('message', 'SEO entry created successfully');

        $this->assertDatabaseHas('settings', [
            'group' => 'seo',
            'label' => 'Automation Test Title'
        ]);

        // Verify it injects into the middleware
        $pageResponse = $this->get($path);
        $pageResponse->assertStatus(200);
        $pageResponse->assertSee('Automation Test Title');
        $pageResponse->assertSee('Automation Test Description');

        // Cleanup
        Setting::where('key', 'like', 'seo_custom_%')->where('label', 'Automation Test Title')->delete();
    }

    /** @test */
    public function middleware_falls_back_to_prefix_match()
    {
        // 1. Create a parent SEO entry
        $parentPath = '/automated-parent-' . uniqid();
        Setting::create([
            'key' => 'seo_custom_parent',
            'group' => 'seo',
            'type' => 'json',
            'value' => json_encode([
                'path' => $parentPath,
                'title' => 'Parent Title',
                'description' => 'Parent Description',
                'is_system' => false
            ]),
            'label' => 'Parent'
        ]);

        Cache::flush();

        // 2. Request a sub-path
        $subPath = $parentPath . '/sub-page';
        $response = $this->get($subPath);
        
        $response->assertStatus(200);
        $response->assertSee('Parent Title');

        // Cleanup
        Setting::where('key', 'seo_custom_parent')->delete();
    }

    /** @test */
    public function system_entries_cannot_be_deleted()
    {
        $systemEntry = Setting::where('group', 'seo')->where('key', 'seo_homepage')->first();
        
        if (!$systemEntry) {
            $this->markTestSkipped('System entry not found');
        }

        $response = $this->actingAs($this->admin)->deleteJson("/api/admin/settings/seo/{$systemEntry->key}");
        
        $response->assertStatus(403)
                 ->assertJsonPath('message', 'System SEO entries cannot be deleted.');
    }
}
