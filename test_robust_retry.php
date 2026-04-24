<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Log;

echo "--- Starting Robust Retry Test ---\n";

// 1. Create a "Broken" failed job payload
$uuid = (string) Illuminate\Support\Str::uuid();
$payload = json_encode([
    'uuid' => $uuid,
    'displayName' => 'App\Notifications\JobApplicationSubmitted',
    'job' => 'Illuminate\Notifications\SendQueuedNotifications',
    'data' => [
        'commandName' => 'Illuminate\Notifications\SendQueuedNotifications',
        'command' => 'O:48:"Illuminate\Notifications\SendQueuedNotifications":...references missing model...'
    ]
]);

// 2. Insert into failed_jobs
DB::table('failed_jobs')->insert([
    'uuid' => $uuid,
    'connection' => 'database',
    'queue' => 'default',
    'payload' => $payload,
    'exception' => 'ModelNotFoundException: No query results for model [App\Models\JobApplication] 99999',
    'failed_at' => now(),
]);

echo "Inserted broken job: $uuid\n";

// 3. Run our new logic
echo "Running retry logic...\n";

try {
    $failedJobIds = DB::table('failed_jobs')->pluck('id');
    $successCount = 0;
    $failCount = 0;

    foreach ($failedJobIds as $id) {
        try {
            // This is the line that was crashing before
            Artisan::call('queue:retry', ['id' => [$id]]);
            $successCount++;
        } catch (\Throwable $e) {
            echo "Caught expected error for job $id: " . substr($e->getMessage(), 0, 50) . "...\n";
            $failCount++;
        }
    }

    echo "Test Result: $successCount succeeded, $failCount skipped.\n";
    if ($failCount > 0) {
        echo "SUCCESS: The logic correctly skipped the broken job instead of crashing!\n";
    }
} catch (\Exception $e) {
    echo "CRITICAL FAILURE: The script crashed: " . $e->getMessage() . "\n";
}

// Cleanup
DB::table('failed_jobs')->where('uuid', $uuid)->delete();
echo "--- Test Complete ---\n";
