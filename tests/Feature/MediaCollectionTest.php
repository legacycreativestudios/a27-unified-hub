<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Models\User;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class MediaCollectionTest extends TestCase
{
    #[Test]
    public function general_library_does_not_return_avatar_media()
    {
        $admin = User::firstWhere('role', 'admin');
        if (! $admin) {
            $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        }

        $avatarUser = User::factory()->create(['role' => 'user', 'is_active' => true]);

        // Create an avatar media item
        $avatarMedia = Media::create([
            'user_id' => $avatarUser->id,
            'filename' => 'test_avatar.jpg',
            'original_name' => 'test_avatar.jpg',
            'path' => 'avatars/test_avatar.jpg',
            'disk' => 'public',
            'mime_type' => 'image/jpeg',
            'size' => 1024,
            'collection' => 'avatars',
        ]);

        // Create a general media item
        $generalMedia = Media::create([
            'user_id' => $admin->id,
            'filename' => 'general_doc.pdf',
            'original_name' => 'general_doc.pdf',
            'path' => 'media/2026/08/general_doc.pdf',
            'disk' => 'public',
            'mime_type' => 'application/pdf',
            'size' => 2048,
            'collection' => 'default',
        ]);

        // 1. Admin queries General Library (collection=default)
        $response = $this->actingAs($admin)
            ->getJson('/api/media?collection=default');

        $response->assertStatus(200);
        $data = $response->json('data');
        $mediaIds = collect($data)->pluck('id')->toArray();

        $this->assertContains($generalMedia->id, $mediaIds);
        $this->assertNotContains($avatarMedia->id, $mediaIds);

        // 2. Admin queries Profile Pictures (collection=avatars)
        $responseAvatars = $this->actingAs($admin)
            ->getJson('/api/media?collection=avatars');

        $responseAvatars->assertStatus(200);
        $avatarData = $responseAvatars->json('data');
        $avatarMediaIds = collect($avatarData)->pluck('id')->toArray();

        $this->assertContains($avatarMedia->id, $avatarMediaIds);
        $this->assertNotContains($generalMedia->id, $avatarMediaIds);

        // Cleanup
        $avatarMedia->delete();
        $generalMedia->delete();
        $avatarUser->forceDelete();
    }

    #[Test]
    public function setting_avatar_from_media_updates_collection_to_avatars()
    {
        $user = User::factory()->create(['role' => 'user', 'is_active' => true]);

        $media = Media::create([
            'user_id' => $user->id,
            'filename' => 'photo_to_avatar.jpg',
            'original_name' => 'photo_to_avatar.jpg',
            'path' => 'media/2026/08/photo_to_avatar.jpg',
            'disk' => 'public',
            'mime_type' => 'image/jpeg',
            'size' => 1024,
            'collection' => 'default',
        ]);

        $this->assertEquals('default', $media->collection);

        $response = $this->actingAs($user)
            ->postJson('/api/profile/avatar/media', [
                'media_id' => $media->id,
            ]);

        $response->assertStatus(200);

        $media->refresh();
        $this->assertEquals('avatars', $media->collection);

        $user->refresh();
        $this->assertEquals('media/2026/08/photo_to_avatar.jpg', $user->avatar);

        // Cleanup
        $media->delete();
        $user->forceDelete();
    }
}
