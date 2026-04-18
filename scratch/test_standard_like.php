<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\JobApplication;

$search = 'fago';
echo "Testing Search for '$search' using standard LIKE\n";

$apps = JobApplication::whereHas('applicant', function($q) use ($search) {
    $q->where('name', 'LIKE', "%{$search}%");
})->orWhereHas('job', function($q) use ($search) {
    $q->where('title', 'LIKE', "%{$search}%");
})->with(['applicant:id,name', 'job:id,title'])->get();

echo "Results count: " . $apps->count() . "\n";
foreach($apps as $app) {
    echo "ID: {$app->id} | Applicant: " . ($app->applicant->name ?? 'N/A') . " | Job: " . ($app->job->title ?? 'N/A') . "\n";
}
