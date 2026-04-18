<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\RecruitmentActivity;

echo "Checking RecruitmentActivity subjects...\n";
$orphanCount = 0;
RecruitmentActivity::chunk(100, function ($activities) use (&$orphanCount) {
    foreach ($activities as $a) {
        if ($a->subject_id && !$a->subject) {
            $orphanCount++;
        }
    }
});

echo "Total orphans: " . $orphanCount . "\n";
