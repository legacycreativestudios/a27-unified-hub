<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\JobApplication;
use App\Models\JobListing;
use App\Models\JobReport;
use Illuminate\Support\Facades\DB;

function runTest($name, $callback) {
    echo "\n--- Running Test: $name ---\n";
    $results = $callback();
    echo "Results count: " . $results->count() . "\n";
    foreach($results->take(3) as $res) {
        if (isset($res['title'])) echo "Job: " . $res['title'] . "\n";
        if (isset($res['applicant'])) echo "Applicant: " . $res['applicant'] . "\n";
        if (isset($res['job'])) echo "Job (linked): " . $res['job'] . "\n";
    }
}

// 1. Test Application Search for "fago"
runTest("Application search for 'fago'", function() {
    $request = new \Illuminate\Http\Request(['search' => 'fago']);
    $controller = new \App\Http\Controllers\Api\AdminRecruitmentController();
    $method = new ReflectionMethod($controller, 'getAllApplicationsList');
    $method->setAccessible(true);
    return $method->invoke($controller, $request);
});

// 2. Test Job listing search for "Fuel"
runTest("Job search for 'Fuel'", function() {
    $request = new \Illuminate\Http\Request(['search' => 'Fuel']);
    $controller = new \App\Http\Controllers\Api\AdminRecruitmentController();
    $method = new ReflectionMethod($controller, 'getAllJobsList');
    $method->setAccessible(true);
    return $method->invoke($controller, $request);
});

// 3. Test safety report search
runTest("Safety report search for 'title' or 'name'", function() {
    $request = new \Illuminate\Http\Request(['search' => 'Play']);
    $controller = new \App\Http\Controllers\Api\AdminRecruitmentController();
    $method = new ReflectionMethod($controller, 'getSafetyQueueList');
    $method->setAccessible(true);
    return $method->invoke($controller, $request);
});

echo "\nVerification Complete.\n";
