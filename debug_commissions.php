<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "Debug Start\n";

try {
    $apps = App\Models\JobApplication::with(['job:id,title,employer_id', 'job.employer:id,name'])
        ->whereNotNull('commission_amount')
        ->where('commission_amount', '>', 0)
        ->limit(5)
        ->get();
    
    echo "Found " . $apps->count() . " records.\n";
    
    foreach($apps as $app) {
        $job = $app->job;
        $employer = $job ? $job->employer : null;
        echo "App ID: {$app->id}\n";
        echo " - Job: " . ($job ? $job->title . " (ID: {$job->id})" : 'NULL') . "\n";
        echo " - Employer: " . ($employer ? $employer->name . " (ID: {$employer->id})" : 'NULL') . "\n";
    }
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
echo "Debug End\n";
