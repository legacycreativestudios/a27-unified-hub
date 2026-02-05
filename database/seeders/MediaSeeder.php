<?php

namespace Database\Seeders;

use App\Models\Media;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class MediaSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get admin user or first user
        $user = User::where('role', 'admin')->first() ?? User::first();
        
        if (!$user) {
            $this->command->warn('No user found. Skipping media seeder.');
            return;
        }

        $this->command->info('Seeding external media URLs...');

        // Existing Unsplash images used in the project
        $externalImages = [
            // Cleaning page
            [
                'url' => 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=1920',
                'title' => 'Cleaning Service Hero',
                'collection' => 'cleaning',
            ],
            [
                'url' => 'https://images.unsplash.com/photo-1581578731117-104f2a412726?auto=format&fit=crop&q=80&w=1920',
                'title' => 'Professional Cleaning',
                'collection' => 'cleaning',
            ],
            // Recruitment page
            [
                'url' => 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&q=80&w=1920',
                'title' => 'Recruitment Hero',
                'collection' => 'recruitment',
            ],
            // Interior Design page
            [
                'url' => 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=1920',
                'title' => 'Interior Design Hero',
                'collection' => 'interior-design',
            ],
            // Real Estate page
            [
                'url' => 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=1920',
                'title' => 'Real Estate Hero',
                'collection' => 'real-estate',
            ],
            [
                'url' => 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=1920',
                'title' => 'Modern Building',
                'collection' => 'real-estate',
            ],
            // About page
            [
                'url' => 'https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&q=80&w=1920',
                'title' => 'Team Meeting',
                'collection' => 'about',
            ],
            [
                'url' => 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=1920',
                'title' => 'Professional',
                'collection' => 'about',
            ],
            // Contact page
            [
                'url' => 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80',
                'title' => 'Contact Hero',
                'collection' => 'contact',
            ],
        ];

        $bar = $this->command->getOutput()->createProgressBar(count($externalImages));
        $bar->start();

        $imported = 0;
        $skipped = 0;

        foreach ($externalImages as $image) {
            // Skip if already exists
            if (Media::where('external_url', $image['url'])->exists()) {
                $skipped++;
                $bar->advance();
                continue;
            }

            // Get image info
            $urlPath = parse_url($image['url'], PHP_URL_PATH);
            $originalName = basename($urlPath) ?: 'unsplash-image.jpg';
            $filename = Str::slug($image['title']) . '.jpg';

            // Try to get dimensions
            $metadata = [];
            $imageInfo = @getimagesize($image['url']);
            if ($imageInfo) {
                $metadata['width'] = $imageInfo[0];
                $metadata['height'] = $imageInfo[1];
            }

            Media::create([
                'user_id' => $user->id,
                'filename' => $filename,
                'original_name' => $originalName,
                'path' => null,
                'disk' => 'public',
                'mime_type' => 'image/jpeg',
                'size' => 0,
                'title' => $image['title'],
                'alt_text' => $image['title'],
                'metadata' => $metadata,
                'collection' => $image['collection'],
                'external_url' => $image['url'],
                'is_external' => true,
            ]);

            $imported++;
            $bar->advance();
        }

        $bar->finish();
        $this->command->newLine(2);
        $this->command->info("✓ Imported: {$imported} images");
        
        if ($skipped > 0) {
            $this->command->warn("⚠ Skipped: {$skipped} images (already exist)");
        }
    }
}
