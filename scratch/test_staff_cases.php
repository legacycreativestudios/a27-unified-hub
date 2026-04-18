<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\JobApplication;
use Illuminate\Support\Facades\DB;

function testSearch($term) {
    echo "\nTesting search for: '$term'\n";
    DB::enableQueryLog();
    $results = JobApplication::whereHas('applicant', fn ($a) => $a->where('name', 'like', "%{$term}%"))
        ->orWhereHas('job', fn ($j) => $j->where('title', 'like', "%{$term}%"))
        ->get();
    echo "Results count: " . $results->count() . "\n";
    print_r(DB::getQueryLog());
    DB::disableQueryLog();
}

testSearch('staff');
testSearch('Staff');
testSearch('Staff User');
