<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class DeployController extends Controller
{
    /**
     * Get deployment status including pending migrations and system info
     */
    public function status(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! ($user->isAdmin() || $user->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        try {
            // Check for Update Package
            $packagePath = base_path('release.zip');
            $hasUpdatePackage = file_exists($packagePath);
            $packageDate = $hasUpdatePackage ? date('Y-m-d H:i:s', filemtime($packagePath)) : null;

            // Get migration status
            $migrationStatus = $this->getMigrationStatus();
            $needsMigration = $migrationStatus['pending_count'] > 0;

            // Check for seeding requirements
            $isFresh = $this->isFreshInstall();
            $needsSeeding = $isFresh || ! User::where('role', 'admin')->exists();

            // Get system info
            $systemInfo = [
                'php_version' => PHP_VERSION,
                'laravel_version' => app()->version(),
                'app_env' => app()->environment(),
                'debug_mode' => config('app.debug'),
                'timezone' => config('app.timezone'),
            ];

            // Get last migration timestamp
            $lastMigration = null;
            if (Schema::hasTable('migrations')) {
                $last = DB::table('migrations')->orderByDesc('id')->first();
                $lastMigration = $last ? $last->migration : null;
            }

            return response()->json([
                'status' => 'success',
                'data' => [
                    'has_update_package' => $hasUpdatePackage,
                    'package_date' => $packageDate,
                    'needs_migration' => $needsMigration,
                    'needs_seeding' => $needsSeeding,
                    'is_fresh_install' => $isFresh,
                    'migrations' => $migrationStatus,
                    'system' => $systemInfo,
                    'last_migration' => $lastMigration,
                    'timestamp' => now()->toIso8601String(),
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('Deploy status check failed: '.$e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to get deploy status: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Programmatically unzip the release.zip file
     */
    public function unzip(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! ($user->isAdmin() || $user->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $zipFile = base_path('release.zip');
        $extractPath = base_path('./');

        if (! file_exists($zipFile)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Update package (release.zip) not found.',
            ], 404);
        }

        try {
            Log::info("Deploy: Unzip initiated by {$user->email}");

            if (! class_exists('ZipArchive')) {
                throw new \Exception('PHP ZipArchive extension is not enabled on this server.');
            }

            $zip = new \ZipArchive;
            $res = $zip->open($zipFile);

            if ($res === true) {
                // Extract all files
                $zip->extractTo($extractPath);
                $zip->close();

                // Delete the zip file after successful extraction
                if (file_exists($zipFile)) {
                    unlink($zipFile);
                    Log::info('Deploy: Removed release.zip after extraction');
                }

                Log::info('Deploy: Unzip completed successfully');

                return response()->json([
                    'status' => 'success',
                    'message' => 'Update package extracted and removed successfully.',
                    'timestamp' => now()->toIso8601String(),
                ]);
            } else {
                throw new \Exception('Failed to open zip file. Error code: '.$res);
            }
        } catch (\Exception $e) {
            Log::error('Deploy unzip failed: '.$e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'Extraction failed: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Run pending database migrations
     */
    public function migrate(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! ($user->isAdmin() || $user->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        try {
            Log::info("Deploy: Migration initiated by {$user->email}");

            $isFresh = $this->isFreshInstall();
            $output = '';

            if ($isFresh) {
                Log::info('Deploy: Fresh install detected. Running full migration and seeding.');
                Artisan::call('migrate', ['--force' => true]);
                $output .= Artisan::output();

                Artisan::call('db:seed', ['--force' => true]);
                $output .= "\n".Artisan::output();

                $this->updateInstalledVersion('initial');
            } else {
                // Run standard migrations
                Artisan::call('migrate', ['--force' => true]);
                $output = Artisan::output();
                $this->updateInstalledVersion('update');
            }

            Log::info('Deploy: Migration completed successfully');

            return response()->json([
                'status' => 'success',
                'message' => $isFresh ? 'System initialized successfully.' : 'Migrations completed successfully.',
                'output' => $output,
                'is_fresh' => $isFresh,
                'timestamp' => now()->toIso8601String(),
            ]);
        } catch (\Exception $e) {
            Log::error('Deploy migration failed: '.$e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'Migration failed: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Clear and rebuild all caches
     */
    public function clearCache(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! $user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        try {
            Log::info("Deploy: Cache clear initiated by {$user->email}");

            $outputs = [];

            try {
                // Clear all caches
                Artisan::call('cache:clear');
                $outputs['cache'] = trim(Artisan::output());

                Artisan::call('config:clear');
                $outputs['config'] = trim(Artisan::output());

                Artisan::call('route:clear');
                $outputs['route'] = trim(Artisan::output());

                Artisan::call('view:clear');
                $outputs['view'] = trim(Artisan::output());

                // Rebuild caches for production
                if (app()->environment('production')) {
                    Artisan::call('config:cache');
                    $outputs['config_cache'] = trim(Artisan::output());

                    Artisan::call('route:cache');
                    $outputs['route_cache'] = trim(Artisan::output());

                    Artisan::call('view:cache');
                    $outputs['view_cache'] = trim(Artisan::output());
                }
            } catch (\Throwable $artisanError) {
                $outputs['warning'] = 'Artisan commands failed: ' . $artisanError->getMessage() . '. Fallback to native PHP clearance executed.';
                
                \Illuminate\Support\Facades\Cache::flush();
                
                $viewPath = config('view.compiled');
                if ($viewPath && file_exists($viewPath)) {
                    foreach (glob($viewPath . '/*') as $file) {
                        if (is_file($file)) {
                            @unlink($file);
                        }
                    }
                }

                $cacheFiles = [
                    app()->getCachedConfigPath(),
                    app()->getCachedRoutesPath(),
                    app()->getCachedEventsPath(),
                ];
                foreach ($cacheFiles as $filePath) {
                    if (file_exists($filePath)) {
                        @unlink($filePath);
                    }
                }
            }

            Log::info('Deploy: Cache cleared and rebuilt successfully');

            return response()->json([
                'status' => 'success',
                'message' => 'Caches cleared and rebuilt successfully.',
                'output' => $outputs,
                'timestamp' => now()->toIso8601String(),
            ]);
        } catch (\Exception $e) {
            Log::error('Deploy cache clear failed: '.$e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'Cache clear failed: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Run database seeders
     */
    public function seed(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! $user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        try {
            $class = $request->input('class', 'DatabaseSeeder');
            Log::info("Deploy: Seeding initiated by {$user->email} for class: {$class}");

            $params = ['--force' => true];
            if ($class !== 'DatabaseSeeder') {
                $params['--class'] = $class;
            }

            Artisan::call('db:seed', $params);
            $output = Artisan::output();

            Log::info('Deploy: Seeding completed successfully');

            return response()->json([
                'status' => 'success',
                'message' => "Seeding ($class) completed successfully.",
                'output' => $output,
                'timestamp' => now()->toIso8601String(),
            ]);
        } catch (\Exception $e) {
            Log::error('Deploy seeding failed: '.$e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'Seeding failed: '.$e->getMessage(),
            ], 500);
        }
    }

    public function linkStorage(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! ($user->isAdmin() || $user->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        try {
            Log::info("Deploy: Storage link initiated by {$user->email}");

            // Check if symlink is enabled on the server
            if (! function_exists('symlink')) {
                throw new \Exception('The PHP symlink() function is disabled on this server. Please contact your host to enable it or create the link manually via cPanel Terminal using: ln -s '.storage_path('app/public').' '.public_path('storage'));
            }

            // Force the removal of any existing broken link or file at public/storage
            $publicStoragePath = public_path('storage');
            if (file_exists($publicStoragePath) || is_link($publicStoragePath)) {
                @unlink($publicStoragePath);
            }

            // Execute the Artisan command
            Artisan::call('storage:link', ['--force' => true]);
            $output = Artisan::output();

            Log::info('Deploy: Storage link completed successfully');

            return response()->json([
                'status' => 'success',
                'message' => 'Storage link created successfully.',
                'output' => $output,
                'timestamp' => now()->toIso8601String(),
            ]);
        } catch (\Throwable $e) {
            Log::error('Deploy storage:link failed: '.$e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'Storage link failed: '.$e->getMessage(),
                'hint' => 'Check if symlink() is enabled or if permissions are correct on the public/ directory.',
            ], 500);
        }
    }

    /**
     * Run Laravel optimize command
     */
    public function optimize(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! $user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        try {
            Log::info("Deploy: Optimize initiated by {$user->email}");

            Artisan::call('optimize');
            $output = Artisan::output();

            Log::info('Deploy: Optimization completed successfully');

            return response()->json([
                'status' => 'success',
                'message' => 'Application optimized successfully.',
                'output' => $output,
                'timestamp' => now()->toIso8601String(),
            ]);
        } catch (\Exception $e) {
            Log::error('Deploy optimize failed: '.$e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'Optimization failed: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get recent deployment-related logs
     */
    public function logs(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! $user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        try {
            $logFile = storage_path('logs/laravel.log');
            $lines = [];

            if (file_exists($logFile)) {
                // Read last 100 lines
                $file = new \SplFileObject($logFile, 'r');
                $file->seek(PHP_INT_MAX);
                $totalLines = $file->key();

                $startLine = max(0, $totalLines - 100);
                $file->seek($startLine);

                while (! $file->eof()) {
                    $line = $file->fgets();
                    if (trim($line) !== '') {
                        $lines[] = $line;
                    }
                }
            }

            // Filter for deploy-related entries
            $deployLogs = array_filter($lines, function ($line) {
                return stripos($line, 'deploy') !== false
                    || stripos($line, 'migration') !== false
                    || stripos($line, 'artisan') !== false
                    || stripos($line, 'error') !== false;
            });

            return response()->json([
                'status' => 'success',
                'data' => [
                    'logs' => array_values(array_slice($deployLogs, -50)),
                    'total_lines' => count($lines),
                ],
                'timestamp' => now()->toIso8601String(),
            ]);
        } catch (\Exception $e) {
            Log::error('Deploy logs fetch failed: '.$e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to fetch logs: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get migration status - pending and ran migrations
     */
    private function getMigrationStatus(): array
    {
        $ran = [];
        $pending = [];

        if (Schema::hasTable('migrations')) {
            $ran = DB::table('migrations')->pluck('migration')->toArray();
        }

        // Get all migration files
        $migrationPath = database_path('migrations');
        $files = glob($migrationPath.'/*.php') ?: [];

        foreach ($files as $file) {
            $migrationName = pathinfo($file, PATHINFO_FILENAME);
            if (! in_array($migrationName, $ran)) {
                $pending[] = $migrationName;
            }
        }

        return [
            'ran_count' => count($ran),
            'pending_count' => count($pending),
            'pending' => $pending,
        ];
    }

    /**
     * Check if this is a fresh installation (empty database)
     */
    public function isFreshInstall(): bool
    {
        try {
            // Check if migrations table exists
            if (! Schema::hasTable('migrations')) {
                return true;
            }

            // Check if users table is empty
            if (Schema::hasTable('users')) {
                return User::count() === 0;
            }

            return true;
        } catch (\Exception $e) {
            return true;
        }
    }

    /**
     * Update the installation manifest
     */
    private function updateInstalledVersion(string $trigger): void
    {
        try {
            $path = storage_path('installed.json');
            $version = config('app.version', '1.0.0');
            $data = [
                'version' => $version,
                'last_updated' => now()->toDateTimeString(),
                'last_deploy_trigger' => $trigger,
            ];
            file_put_contents($path, json_encode($data, JSON_PRETTY_PRINT));

            // Broadcast the update to all connected clients (Removed)
        } catch (\Exception $e) {
            Log::warning('Failed to update installed.json: '.$e->getMessage());
        }
    }
}
