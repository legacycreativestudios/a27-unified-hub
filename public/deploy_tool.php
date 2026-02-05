<?php
/**
 * Deployment Tool 🛠️
 * Runs migrations and clears caches.
 */

// Simple password protection (optional)
// define('AUTH_KEY', 'your_secret_here');
// if (!isset($_GET['key']) || $_GET['key'] !== AUTH_KEY) die('Unauthorized');

require __DIR__.'/../vendor/autoload.php';
$app = require __DIR__.'/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\Artisan;

function runArtisan($command, $params = []) {
    try {
        echo "Running: <code>php artisan $command</code>... ";
        Artisan::call($command, $params);
        echo "<span style='color: green;'>Done</span><br>";
        echo "<pre>" . Artisan::output() . "</pre><hr>";
    } catch (\Exception $e) {
        echo "<span style='color: red;'>Error: " . $e->getMessage() . "</span><br><hr>";
    }
}

echo "<html><body style='font-family: monospace; padding: 20px;'>";
echo "<h1>Backend Deployment Tool</h1>";

if (isset($_POST['action'])) {
    if ($_POST['action'] === 'migrate') {
        runArtisan('migrate', ['--force' => true]);
    } elseif ($_POST['action'] === 'seed') {
        runArtisan('db:seed', ['--force' => true]);
    } elseif ($_POST['action'] === 'optimize') {
        runArtisan('optimize:clear');
        runArtisan('optimize');
    }
    echo "<a href='deploy_tool.php'>← Back</a>";
} else {
    echo "<h3>Select Task:</h3>";
    echo "<form method='post'><button type='submit' name='action' value='migrate' style='padding: 10px 20px; background: #48bb78; color: white; border: none; cursor: pointer; margin-right: 10px;'>Run Migrations</button>";
    echo "<button type='submit' name='action' value='seed' style='padding: 10px 20px; background: #ed8936; color: white; border: none; cursor: pointer;'>Run Seeders (Settings)</button></form><br>";
    echo "<form method='post'><button type='submit' name='action' value='optimize' style='padding: 10px 20px; background: #4299e1; color: white; border: none; cursor: pointer;'>Clear & Rebuild Cache</button></form><br>";
    echo "<p style='color: orange;'>⚠️ Reminder: Delete this file after use!</p>";
}

echo "</body></html>";
