<?php

use App\Models\JobListing;

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$job = JobListing::find(47);

if (!$job) {
    echo "Job 47 not found.\n";
    exit;
}

echo "Job: {$job->title}\n";
echo "Current Education Levels: " . $job->educationLevels->pluck('name')->implode(', ') . "\n";

// Detach all education levels
$job->educationLevels()->detach();

echo "Detached all education levels.\n";

$job->refresh();
echo "New Education Levels Count: " . $job->educationLevels->count() . "\n";
