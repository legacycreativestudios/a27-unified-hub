<?php

namespace App\Console\Commands;

use App\Models\Media;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ImportMedia extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'media:import 
                            {path? : Path to scan for media files}
                            {--user= : User ID to associate with imported files (defaults to first admin)}
                            {--url= : Import a single external URL}
                            {--collection=default : Collection name for imported files}';

    /**
     * The console command description.
     */
    protected $description = 'Import existing files or external URLs into the media library';

    /**
     * Supported MIME types
     */
    protected array $supportedTypes = [
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'png' => 'image/png',
        'gif' => 'image/gif',
        'webp' => 'image/webp',
        'svg' => 'image/svg+xml',
        'pdf' => 'application/pdf',
    ];

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        // Get user
        $userId = $this->option('user');
        $user = $userId 
            ? User::find($userId) 
            : User::where('role', 'admin')->first();

        if (!$user) {
            $this->error('No user found. Please specify a valid user ID with --user=ID');
            return 1;
        }

        $this->info("Importing as user: {$user->name} (ID: {$user->id})");

        // Handle single URL import
        if ($url = $this->option('url')) {
            return $this->importExternalUrl($url, $user);
        }

        // Handle folder scan
        $path = $this->argument('path');
        if ($path) {
            return $this->importFromPath($path, $user);
        }

        // No arguments - show help
        $this->info('');
        $this->info('Usage examples:');
        $this->line('  php artisan media:import public/images --user=1');
        $this->line('  php artisan media:import --url="https://example.com/image.jpg"');
        $this->line('  php artisan media:import storage/app/public/uploads');
        
        return 0;
    }

    /**
     * Import files from a local path.
     */
    protected function importFromPath(string $path, User $user): int
    {
        $fullPath = base_path($path);

        if (!is_dir($fullPath)) {
            $this->error("Directory not found: {$fullPath}");
            return 1;
        }

        $files = $this->scanDirectory($fullPath);
        
        if (empty($files)) {
            $this->warn('No supported media files found.');
            return 0;
        }

        $this->info("Found " . count($files) . " files to import.");
        $bar = $this->output->createProgressBar(count($files));
        $bar->start();

        $imported = 0;
        $skipped = 0;

        foreach ($files as $file) {
            $result = $this->importLocalFile($file, $user);
            if ($result) {
                $imported++;
            } else {
                $skipped++;
            }
            $bar->advance();
        }

        $bar->finish();
        $this->newLine(2);
        $this->info("✓ Imported: {$imported} files");
        
        if ($skipped > 0) {
            $this->warn("⚠ Skipped: {$skipped} files (already exist or errors)");
        }

        return 0;
    }

    /**
     * Scan a directory for supported media files.
     */
    protected function scanDirectory(string $path): array
    {
        $files = [];
        $iterator = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator($path, \RecursiveDirectoryIterator::SKIP_DOTS)
        );

        foreach ($iterator as $file) {
            if ($file->isFile()) {
                $ext = strtolower($file->getExtension());
                if (isset($this->supportedTypes[$ext])) {
                    $files[] = $file->getPathname();
                }
            }
        }

        return $files;
    }

    /**
     * Import a single local file.
     */
    protected function importLocalFile(string $filePath, User $user): bool
    {
        $filename = basename($filePath);
        $ext = strtolower(pathinfo($filename, PATHINFO_EXTENSION));
        
        // Check if already imported (by original name)
        if (Media::where('original_name', $filename)->where('user_id', $user->id)->exists()) {
            return false;
        }

        // Generate new filename
        $newFilename = Str::uuid() . '.' . $ext;
        $year = now()->format('Y');
        $month = now()->format('m');
        $storagePath = "media/{$year}/{$month}/{$newFilename}";

        // Copy file to storage
        try {
            $contents = file_get_contents($filePath);
            Storage::disk('public')->put($storagePath, $contents);
        } catch (\Exception $e) {
            $this->error("Failed to copy: {$filename} - {$e->getMessage()}");
            return false;
        }

        // Get metadata
        $metadata = [];
        $mimeType = $this->supportedTypes[$ext] ?? 'application/octet-stream';
        
        if (str_starts_with($mimeType, 'image/')) {
            $imageInfo = @getimagesize($filePath);
            if ($imageInfo) {
                $metadata['width'] = $imageInfo[0];
                $metadata['height'] = $imageInfo[1];
            }
        }

        // Create media record
        Media::create([
            'user_id' => $user->id,
            'filename' => $newFilename,
            'original_name' => $filename,
            'path' => $storagePath,
            'disk' => 'public',
            'mime_type' => $mimeType,
            'size' => filesize($filePath),
            'title' => pathinfo($filename, PATHINFO_FILENAME),
            'metadata' => $metadata,
            'collection' => $this->option('collection'),
            'is_external' => false,
        ]);

        return true;
    }

    /**
     * Import an external URL.
     */
    protected function importExternalUrl(string $url, User $user): int
    {
        $this->info("Importing external URL: {$url}");

        // Check if already imported
        if (Media::where('external_url', $url)->exists()) {
            $this->warn('This URL has already been imported.');
            return 0;
        }

        // Try to get file info
        $headers = @get_headers($url, 1);
        if (!$headers) {
            $this->error('Could not fetch URL headers.');
            return 1;
        }

        $mimeType = is_array($headers['Content-Type'] ?? null) 
            ? $headers['Content-Type'][0] 
            : ($headers['Content-Type'] ?? 'image/jpeg');
        
        $size = (int) (is_array($headers['Content-Length'] ?? null) 
            ? $headers['Content-Length'][0] 
            : ($headers['Content-Length'] ?? 0));

        // Extract filename from URL
        $urlPath = parse_url($url, PHP_URL_PATH);
        $originalName = basename($urlPath) ?: 'external-image.jpg';
        $filename = Str::slug(pathinfo($originalName, PATHINFO_FILENAME)) 
            . '.' . (pathinfo($originalName, PATHINFO_EXTENSION) ?: 'jpg');

        // Get image dimensions
        $metadata = [];
        if (str_starts_with($mimeType, 'image/')) {
            $imageInfo = @getimagesize($url);
            if ($imageInfo) {
                $metadata['width'] = $imageInfo[0];
                $metadata['height'] = $imageInfo[1];
            }
        }

        Media::create([
            'user_id' => $user->id,
            'filename' => $filename,
            'original_name' => $originalName,
            'path' => null,
            'disk' => 'public',
            'mime_type' => $mimeType,
            'size' => $size,
            'title' => pathinfo($originalName, PATHINFO_FILENAME),
            'metadata' => $metadata,
            'collection' => $this->option('collection'),
            'external_url' => $url,
            'is_external' => true,
        ]);

        $this->info('✓ External URL imported successfully.');
        return 0;
    }
}
