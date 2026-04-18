<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\JobApplication;

$apps = JobApplication::whereHas('applicant', fn($q) => $q->where('name', 'like', '%Staff%'))
    ->with('job.employer')
    ->get();

foreach($apps as $app) {
    echo "App ID: {$app->id} | Job: {$app->job->title} | Employer Role: " . ($app->job->employer->role ?? 'N/A') . "\n";
}
