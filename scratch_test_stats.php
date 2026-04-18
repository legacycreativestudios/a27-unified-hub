<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Models\JobListing;
use App\Models\JobApplication;
use App\Models\Interview;
use App\Models\RecruitmentActivity;
use Illuminate\Support\Facades\Cache;
use Illuminate\Http\Request;

try {
    $user = User::where('role', 'admin')->first();
    if (!$user) {
        echo "No admin user found\n";
    } else {
        echo "Found admin user: " . $user->email . "\n";
    }

    $request = new Request();
    $request->setUserResolver(fn() => $user);

    $controller = new \App\Http\Controllers\Api\AdminRecruitmentController();
    $response = $controller->stats($request);
    echo "Response status: " . $response->getStatusCode() . "\n";
    echo "Response data: " . json_encode($response->getData(), JSON_PRETTY_PRINT) . "\n";
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
    echo "File: " . $e->getFile() . "\n";
    echo "Line: " . $e->getLine() . "\n";
    echo "Stack Trace: \n" . $e->getTraceAsString() . "\n";
}
