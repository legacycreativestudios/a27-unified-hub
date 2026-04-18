<?php
define('LARAVEL_START', microtime(true));
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\JobApplication;
use Illuminate\Support\Facades\DB;

$search = 'staff';
$status = 'all';
$scope = 'all';

DB::enableQueryLog();

$query = JobApplication::with(['applicant:id,name,avatar', 'job:id,title,employer_id', 'job.employer:id,role'])
    ->when($status && $status !== 'all', fn ($q) => $q->where('status', $status))
    ->when($search, function ($q, $search) {
        $q->where(function ($sub) use ($search) {
            $sub->whereHas('applicant', fn ($a) => $a->where('name', 'like', "%{$search}%"))
                ->orWhereHas('job', fn ($j) => $j->where('title', 'like', "%{$search}%"));
        });
    })
    ->when($scope === 'platform', function ($q) {
        $q->whereHas('job', fn ($j) => $j->management());
    })
    ->when($scope === 'external', function ($q) {
        $q->whereHas('job', fn ($j) => $j->external());
    })
    ->latest();

$results = $query->get();

echo "Results count: " . $results->count() . "\n";
foreach ($results as $app) {
    echo "ID: {$app->id} | Applicant: {$app->applicant->name} | Job: {$app->job->title} | Status: {$app->status}\n";
}

print_r(DB::getQueryLog());
