<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use Illuminate\Http\Request;

try {
    $user = User::where('role', 'admin')->first();
    if (!$user) {
        die("No admin user found\n");
    }

    $request = new Request([
        'job_status' => 'all',
        'app_status' => 'all',
        'queue' => 'jobs',
        'paginate' => 'true',
        'page' => '1',
        'per_page' => '20'
    ]);
    $request->setUserResolver(fn() => $user);

    $controller = new \App\Http\Controllers\Api\AdminRecruitmentController();
    $response = $controller->stats($request);
    
    echo "Response status: " . $response->getStatusCode() . "\n";
    if ($response->getStatusCode() !== 200) {
        echo "Error Response: " . json_encode($response->getData(), JSON_PRETTY_PRINT) . "\n";
    } else {
        echo "Success\n";
    }
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
    echo "File: " . $e->getFile() . "\n";
    echo "Line: " . $e->getLine() . "\n";
}
