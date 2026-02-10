<?php

use App\Models\JobListing;
use App\Models\EducationLevel;

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$job = JobListing::where('title', 'like', '%Fuel Attendant%')->with('educationLevels')->first();

if (!$job) {
    echo "Job 'Fuel Attendant' not found.\n";
    exit;
}

echo "Job ID: " . $job->id . "\n";
echo "Title: " . $job->title . "\n";
echo "Education Levels Count: " . $job->educationLevels->count() . "\n";

if ($job->educationLevels->count() > 0) {
    echo "Attached Education Levels:\n";
    foreach ($job->educationLevels as $level) {
        echo "- ID: {$level->id}, Name: {$level->name}, Sort Order: {$level->sort_order}\n";
    }
} else {
    echo "No Education Levels attached (Should pass vetting).\n";
}

// Also check Vetting Logic Simulation
echo "\n--- Simulation ---\n";
$requiredLevels = $job->educationLevels;
if ($requiredLevels->count() == 0) {
    echo "Logic: Count is 0 -> PASS\n";
} else {
    $minReqRank = $requiredLevels->min('sort_order');
    echo "Logic: Min Sort Order: $minReqRank\n";
    $reqDetails = $requiredLevels->where('sort_order', $minReqRank)->first();
    echo "Logic: Requirement Name: " . ($reqDetails->name ?? 'N/A') . "\n";
}
