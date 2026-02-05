<?php

namespace Tests\Feature;

use App\Models\User;
use App\Notifications\SystemNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class NotificationSystemTest extends TestCase
{
    use RefreshDatabase;

    public function test_system_notification_can_be_sent_to_user(): void
    {
        Notification::fake();

        $user = User::factory()->create();

        $user->notify(new SystemNotification(
            'Test Title',
            'Test Message',
            'info'
        ));

        Notification::assertSentTo(
            [$user],
            SystemNotification::class,
            function ($notification, $channels) use ($user) {
                return $notification->title === 'Test Title' &&
                       $notification->message === 'Test Message' &&
                       $notification->type === 'info';
            }
        );
    }

    public function test_user_can_retrieve_notifications_via_api(): void
    {
        $user = User::factory()->create();
        
        // Create actual DB notification
        $user->notify(new SystemNotification(
            'API Check',
            'Checking API',
            'success',
            '/test-link',
            'check',
            'testing'
        ));

        $this->actingAs($user);

        $response = $this->getJson('/api/notifications');

        $response->assertStatus(200)
            ->assertJsonStructure([
                '*' => [
                    'id',
                    'type',
                    'title',
                    'message',
                    'link',
                    'icon',
                    'module',
                    'is_read',
                    'created_at',
                    'timestamp'
                ]
            ]);
            
        // Check content
        $data = $response->json()[0];
        $this->assertEquals('API Check', $data['title']);
        $this->assertEquals('success', $data['type']);
        $this->assertEquals('/test-link', $data['link']);
    }

    public function test_user_can_mark_notification_as_read(): void
    {
        $user = User::factory()->create();
        
        // Send notification
        $user->notify(new SystemNotification('Read Test', 'Msg'));
        
        // Get the notification ID from DB
        $notification = $user->notifications()->first();
        
        $this->actingAs($user);

        $response = $this->putJson("/api/notifications/{$notification->id}/read");
        
        $response->assertStatus(200);
        
        $this->assertTrue((bool)$notification->fresh()->is_read);
    }

    public function test_user_can_mark_all_as_read(): void
    {
        $user = User::factory()->create();
        
        // Send multiple
        $user->notify(new SystemNotification('n1', 'm1'));
        $user->notify(new SystemNotification('n2', 'm2'));
        
        $this->actingAs($user);
        
        $response = $this->putJson('/api/notifications/read-all');
        
        $response->assertStatus(200);
        
        $this->assertEquals(0, $user->notifications()->where('is_read', false)->count());
    }
}
