<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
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
        if (!$user || !$user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        try {
            // Get pending migrations
            $migrations = $this->getMigrationStatus();
            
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
                    'migrations' => $migrations,
                    'system' => $systemInfo,
                    'last_migration' => $lastMigration,
                    'timestamp' => now()->toIso8601String(),
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('Deploy status check failed: ' . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to get deploy status: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Run pending database migrations
     */
    public function migrate(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user || !$user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        try {
            Log::info("Deploy: Migration initiated by {$user->email}");

            // Run migrations with --force for production
            Artisan::call('migrate', ['--force' => true]);
            $output = Artisan::output();

            Log::info("Deploy: Migration completed successfully");

            return response()->json([
                'status' => 'success',
                'message' => 'Migrations completed successfully.',
                'output' => $output,
                'timestamp' => now()->toIso8601String(),
            ]);
        } catch (\Exception $e) {
            Log::error('Deploy migration failed: ' . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => 'Migration failed: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Clear and rebuild all caches
     */
    public function clearCache(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user || !$user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        try {
            Log::info("Deploy: Cache clear initiated by {$user->email}");

            $outputs = [];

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

            Log::info("Deploy: Cache cleared and rebuilt successfully");

            return response()->json([
                'status' => 'success',
                'message' => 'Caches cleared and rebuilt successfully.',
                'output' => $outputs,
                'timestamp' => now()->toIso8601String(),
            ]);
        } catch (\Exception $e) {
            Log::error('Deploy cache clear failed: ' . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => 'Cache clear failed: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Run database seeders
     */
    public function seed(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user || !$user->isAdmin()) {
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

            Log::info("Deploy: Seeding completed successfully");

            return response()->json([
                'status' => 'success',
                'message' => "Seeding ($class) completed successfully.",
                'output' => $output,
                'timestamp' => now()->toIso8601String(),
            ]);
        } catch (\Exception $e) {
            Log::error('Deploy seeding failed: ' . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => 'Seeding failed: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Run Laravel optimize command
     */
    public function optimize(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user || !$user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        try {
            Log::info("Deploy: Optimize initiated by {$user->email}");

            Artisan::call('optimize');
            $output = Artisan::output();

            Log::info("Deploy: Optimization completed successfully");

            return response()->json([
                'status' => 'success',
                'message' => 'Application optimized successfully.',
                'output' => $output,
                'timestamp' => now()->toIso8601String(),
            ]);
        } catch (\Exception $e) {
            Log::error('Deploy optimize failed: ' . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => 'Optimization failed: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get recent deployment-related logs
     */
    public function logs(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user || !$user->isAdmin()) {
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

                while (!$file->eof()) {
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
            Log::error('Deploy logs fetch failed: ' . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to fetch logs: ' . $e->getMessage(),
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
        $files = glob($migrationPath . '/*.php');

        foreach ($files as $file) {
            $migrationName = pathinfo($file, PATHINFO_FILENAME);
            if (!in_array($migrationName, $ran)) {
                $pending[] = $migrationName;
            }
        }

        return [
            'ran_count' => count($ran),
            'pending_count' => count($pending),
            'pending' => $pending,
        ];
    }
}
