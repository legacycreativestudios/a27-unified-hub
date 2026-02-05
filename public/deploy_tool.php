<?php
/**
 * Deployment Tool 🛠️
 * Runs migrations and clears caches.
 */

// Simple password protection (optional)
// define('AUTH_KEY', 'your_secret_here');
// if (!isset($_GET['key']) || $_GET['key'] !== AUTH_KEY) die('Unauthorized');

// Enable full error reporting to catch 500 errors
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);
set_time_limit(300); // Extension limit to 5 mins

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
    } catch (\Throwable $e) {
        echo "<span style='color: red;'>Error: " . $e->getMessage() . "</span><br>";
        echo "<pre>" . $e->getTraceAsString() . "</pre><hr>";
    }
}

echo "<html><body style='font-family: monospace; padding: 20px;'>";
echo "<h1>Backend Deployment Tool</h1>";

if (isset($_POST['action'])) {
    if ($_POST['action'] === 'migrate') {
        runArtisan('migrate', ['--force' => true]);
    } elseif ($_POST['action'] === 'migrate_fresh') {
        runArtisan('migrate:fresh', ['--force' => true]);
    } elseif ($_POST['action'] === 'seed') {
        runArtisan('db:seed', ['--force' => true]);
    } elseif (isset($_POST['action_seed'])) {
        runArtisan('db:seed', ['--class' => $_POST['action_seed'], '--force' => true]);
    } elseif ($_POST['action'] === 'optimize') {
        runArtisan('optimize:clear');
        runArtisan('optimize');
    } elseif ($_POST['action'] === 'config_db') {
        $envFile = __DIR__.'/../.env';
        $content = "APP_NAME=\"A27 Global\"\nAPP_ENV=production\nAPP_KEY=base64:".base64_encode(random_bytes(32))."\nAPP_DEBUG=false\nAPP_URL=\"https://".$_SERVER['HTTP_HOST']."\"\n\n";
        $content .= "DB_CONNECTION=mysql\nDB_HOST=".$_POST['db_host']."\nDB_PORT=3306\nDB_DATABASE=".$_POST['db_name']."\nDB_USERNAME=".$_POST['db_user']."\nDB_PASSWORD=\"".$_POST['db_pass']."\"\n\n";
        $content .= "FILESYSTEM_DISK=public\nQUEUE_CONNECTION=database\nSESSION_DRIVER=database\n";
        
        if (file_put_contents($envFile, $content)) {
            echo "<span style='color: green;'>✅ .env file updated successfully!</span><br>";
        } else {
            echo "<span style='color: red;'>❌ Failed to write .env file. Check permissions.</span><br>";
        }
    }
    echo "<br><a href='deploy_tool.php'>← Back</a>";
} else {
    echo "<div style='display: flex; gap: 40px;'>";
    
    echo "<div style='flex: 1;'>";
    echo "<h3>1. Database Setup (MySQL)</h3>";
    echo "<p>Shared hosting works best with MySQL. Create a database in cPanel first.</p>";
    echo "<form method='post'><input type='hidden' name='action' value='config_db'>";
    echo "Host: <input type='text' name='db_host' value='localhost' style='width:100%'><br><br>";
    echo "DB Name: <input type='text' name='db_name' placeholder='yyeuibsl_db' style='width:100%'><br><br>";
    echo "DB User: <input type='text' name='db_user' placeholder='yyeuibsl_user' style='width:100%'><br><br>";
    echo "DB Pass: <input type='password' name='db_pass' style='width:100%'><br><br>";
    echo "<button type='submit' style='padding: 10px 20px; background: #667eea; color: white; border: none; cursor: pointer;'>Save Config & Switch to MySQL</button></form>";
    echo "</div>";

    echo "<div style='flex: 1; border-left: 1px solid #ddd; padding-left: 40px;'>";
    echo "<h3>2. Deployment Tasks</h3>";
    echo "<form method='post'><button type='submit' name='action' value='migrate' style='padding: 10px 20px; background: #48bb78; color: white; border: none; cursor: pointer; margin-bottom: 10px; width: 100%;'>Run Migrations</button></form>";
    echo "<form method='post' onsubmit='return confirm(\"⚠️ WARNING: This will WIPE your database. Continue?\")'><button type='submit' name='action' value='migrate_fresh' style='padding: 10px 20px; background: #e53e3e; color: white; border: none; cursor: pointer; margin-bottom: 10px; width: 100%; font-weight: bold;'>Fresh Migration (Wipe & Re-run)</button></form>";
    
    echo "<h4>Seeding (Run these if the site is empty):</h4>";
    echo "<form method='post'><button type='submit' name='action' value='seed' style='padding: 10px 20px; background: #ed8936; color: white; border: none; cursor: pointer; margin-bottom: 10px; width: 100%;'>Run ALL Seeders (Main)</button></form>";
    echo "<div style='display: grid; grid-template-columns: 1fr 1fr; gap: 5px;'>";
    echo "<form method='post'><button type='submit' name='action_seed' value='SettingsSeeder' style='font-size: 11px; padding: 5px;'>Settings</button></form>";
    echo "<form method='post'><button type='submit' name='action_seed' value='AccessControlIsSeeder' style='font-size: 11px; padding: 5px;'>Access</button></form>";
    echo "<form method='post'><button type='submit' name='action_seed' value='RecruitmentSettingsSeeder' style='font-size: 11px; padding: 5px;'>Recruitment</button></form>";
    echo "</div><br>";

    echo "<form method='post'><button type='submit' name='action' value='optimize' style='padding: 10px 20px; background: #4299e1; color: white; border: none; cursor: pointer; width: 100%;'>Clear & Rebuild Cache</button></form>";
    echo "</div>";
    
    echo "</div>";
    echo "<p style='color: orange; margin-top: 40px;'>⚠️ Reminder: Delete this file and unzip.php after use!</p>";
}

echo "</body></html>";
