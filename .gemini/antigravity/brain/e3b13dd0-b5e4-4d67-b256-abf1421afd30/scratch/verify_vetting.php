<?php

use App\Models\JobListing;
use App\Models\Resume;
use App\Services\VettingService;
use App\Models\JobIndustry;
use Illuminate\Support\Facades\DB;

// Bootstrap Laravel
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

function testVetting() {
    echo "Testing Vetting Service...\n";
    $service = new VettingService();

    // Mock Job
    $job = new JobListing([
        'title' => 'Software Engineer',
        'job_industry_id' => 1, // Assume 1 is Tech
    ]);
    
    // Mock Resume 1: Matching Industry
    $resumeMatch = new Resume([
        'title' => 'Backend Developer',
        'job_industry_id' => 1,
        'skills' => ['PHP', 'Laravel'],
    ]);

    // Mock Resume 2: Mismatching Industry
    $resumeMismatch = new Resume([
        'title' => 'Real Estate Agent',
        'job_industry_id' => 7, // Assume 7 is Real Estate
        'skills' => ['Sales', 'Property'],
    ]);

    $analysisMatch = $service->analyzeApplication($job, $resumeMatch);
    $analysisMismatch = $service->analyzeApplication($job, $resumeMismatch);

    echo "Match Industry Score: " . $analysisMatch['breakdown']['industry']['score'] . " / " . $analysisMatch['breakdown']['industry']['max'] . "\n";
    echo "Mismatch Industry Score: " . $analysisMismatch['breakdown']['industry']['score'] . " / " . $analysisMismatch['breakdown']['industry']['max'] . "\n";
    echo "Mismatch Reasoning: " . $analysisMismatch['reasoning'] . "\n";
}

try {
    testVetting();
} catch (\Throwable $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
