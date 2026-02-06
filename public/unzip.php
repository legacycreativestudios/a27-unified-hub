<?php
/**
 * Project Unzipper 🚀
 * Extracts release.zip into the current directory.
 */

$zipFilename = 'release.zip';
$zipPath = __DIR__ . '/' . $zipFilename;
$extractPath = __DIR__;
$secretKey = 'a27_secure_deploy_' . date('Y'); // Default key: a27_secure_deploy_2026

// Simple security check
if (!isset($_GET['key']) || $_GET['key'] !== $secretKey) {
    die("Access Denied. Please provide the correct security key.");
}

// Check if the zip file exists in the current directory
if (!file_exists($zipPath)) {
    // Try checking the parent directory (common on cPanel when domain points to /public)
    $parentPath = dirname(__DIR__) . '/' . $zipFilename;
    if (file_exists($parentPath)) {
        $zipPath = $parentPath;
        $extractPath = dirname(__DIR__); // Extract into the parent folder
    } else {
        die("Error: Zip file ($zipFilename) not found in " . __DIR__ . " or " . dirname(__DIR__));
    }
}

if (isset($_POST['unzip'])) {
    $zip = new ZipArchive;
    if ($zip->open($zipPath) === TRUE) {
        $zip->extractTo($extractPath);
        $zip->close();
        
        // --- 🧹 CLEAN CACHES ---
        // On shared hosting, we need to manually clear the bootstrap/cache files
        $cachePath = $extractPath . '/bootstrap/cache';
        $filesToClear = [
            'config.php',
            'routes-v7.php',
            'services.php',
            'packages.php',
            'events.php'
        ];
        
        $cleared = [];
        if (is_dir($cachePath)) {
            foreach ($filesToClear as $file) {
                $filePath = $cachePath . '/' . $file;
                if (file_exists($filePath)) {
                    if (unlink($filePath)) {
                        $cleared[] = $file;
                    }
                }
            }
        }
        
        echo "<div style='color: green; padding: 20px; border: 1px solid green; background: #e6fffa;'>
                🎉 <b>Success:</b> Files extracted successfully!<br>";
        
        if (!empty($cleared)) {
            echo "🧹 <b>Caches Cleared:</b> " . implode(', ', $cleared) . "<br>";
        }
        
        echo "<br>
                <a href='./'>Go to Home</a> | <a href='/dashboard/admin/deploy' style='font-weight:bold;'>Go to Deploy Dashboard</a>
              </div>";
    } else {
        echo "<div style='color: red; padding: 20px; border: 1px solid red; background: #fff5f5;'>
                ❌ <b>Error:</b> Could not open zip file. check permissions.
              </div>";
    }
} else {
?>
    <!DOCTYPE html>
    <html>
    <head>
        <title>Deployment Unzipper</title>
        <style>
            body { font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #f7fafc; }
            .card { background: white; padding: 40px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); text-align: center; }
            button { background: #4299e1; color: white; border: none; padding: 10px 20px; border-radius: 4px; cursor: pointer; font-size: 16px; }
            button:hover { background: #3182ce; }
        </style>
    </head>
    <body>
        <div class="card">
            <h1>Ready to Update?</h1>
            <p>File found: <b><?php echo $zipFilename; ?></b> (<?php echo round(filesize($zipPath) / 1024 / 1024, 2); ?> MB)</p>
            <form method="post">
                <button type="submit" name="unzip">Unzip Now</button>
            </form>
        </div>
    </body>
    </html>
<?php
}
?>
