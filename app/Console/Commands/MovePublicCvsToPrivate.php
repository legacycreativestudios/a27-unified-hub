<?php

namespace App\Console\Commands;

use App\Models\UserProfile;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

class MovePublicCvsToPrivate extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'cv:secure-migration';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Move existing CVs from public storage to private storage';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Starting CV migration to secure storage...');

        $profiles = UserProfile::whereNotNull('cv_file')->get();
        $count = 0;
        $errors = 0;

        foreach ($profiles as $profile) {
            $path = $profile->cv_file;

            // Check if file exists in public disk
            if (Storage::disk('public')->exists($path)) {
                try {
                    // Read file content
                    $content = Storage::disk('public')->get($path);

                    // Write to private disk (same path structure)
                    Storage::disk('private')->put($path, $content);

                    // Verify write success
                    if (Storage::disk('private')->exists($path)) {
                        // Delete from public
                        Storage::disk('public')->delete($path);
                        $count++;
                        $this->line("Moved: {$path}");
                    } else {
                        $this->error("Failed to write to private disk: {$path}");
                        $errors++;
                    }
                } catch (\Exception $e) {
                    $this->error("Error moving {$path}: " . $e->getMessage());
                    $errors++;
                }
            } elseif (Storage::disk('private')->exists($path)) {
                $this->info("Skipping (already private): {$path}");
            } else {
                $this->warn("File not found in public or private: {$path}");
            }
        }

        $this->info("Migration completed.");
        $this->info("Moved: {$count}");
        $this->info("Errors: {$errors}");
    }
}
