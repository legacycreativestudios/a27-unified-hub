<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\EmailLog;
use Illuminate\Support\Facades\DB;

echo "--- Starting Reset Stuck Logs Test (Forced Timestamps) ---\n";

// 1. Create a "Stuck" log (from 2 hours ago) using DB facade to bypass Eloquent protection
$stuckId = DB::table('email_logs')->insertGetId([
    'recipient' => 'stuck-user@example.com',
    'subject' => 'Stuck Test Email',
    'status' => 'sending',
    'created_at' => now()->subHours(2),
    'updated_at' => now()->subHours(2),
]);

// 2. Create a "Fresh" log (from 1 minute ago)
$freshId = DB::table('email_logs')->insertGetId([
    'recipient' => 'fresh-user@example.com',
    'subject' => 'Fresh Test Email',
    'status' => 'sending',
    'created_at' => now()->subMinutes(1),
    'updated_at' => now()->subMinutes(1),
]);

echo "Created 1 stuck log (ID: $stuckId) and 1 fresh log (ID: $freshId).\n";

// 3. Run the exact logic from the controller
echo "Running reset logic...\n";

$count = EmailLog::where('status', 'sending')
    ->where('created_at', '<=', now()->subMinutes(60))
    ->update([
        'status' => 'failed',
        'error_message' => 'Processing timeout: The worker likely crashed or timed out while sending this email.',
    ]);

echo "Reset logic updated {$count} records.\n";

// 4. Verify results
$stuckStatus = EmailLog::find($stuckId)->status;
$freshStatus = EmailLog::find($freshId)->status;

echo "Stuck Log Status (Expect 'failed'): $stuckStatus\n";
echo "Fresh Log Status (Expect 'sending'): $freshStatus\n";

if ($stuckStatus === 'failed' && $freshStatus === 'sending') {
    echo "SUCCESS: The logic correctly reset the old log and left the fresh one alone!\n";
} else {
    echo "FAILURE: Logic did not behave as expected.\n";
}

// Cleanup
DB::table('email_logs')->whereIn('id', [$stuckId, $freshId])->delete();
echo "--- Test Complete ---\n";
