<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\JobApplication;
use Illuminate\Support\Facades\DB;

$request = new \Illuminate\Http\Request(['search' => 'fago']);
$controller = new \App\Http\Controllers\Api\AdminRecruitmentController();
$method = new ReflectionMethod($controller, 'getAllApplicationsList');
$method->setAccessible(true);

DB::enableQueryLog();
$results = $method->invoke($controller, $request);
$queries = DB::getQueryLog();

echo "Results count: " . count($results) . "\n";
print_r($queries);
