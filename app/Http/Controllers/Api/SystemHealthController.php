<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class SystemHealthController extends Controller
{
    /**
     * Get system health status
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! ($user->isAdmin() || $user->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json([
            'status' => 'success',
            'data' => [
                'environment' => $this->getEnvironmentInfo(),
                'database' => $this->checkDatabase(),
                'email' => $this->checkEmail(),
                'queue' => $this->checkQueue(),
                'storage' => $this->checkStorage(),
                'cache' => $this->checkCache(),
                'logs' => $this->checkLogs(),
            ],
            'timestamp' => now()->toIso8601String(),
        ]);
    }

    /**
     * Get environment information
     */
    private function getEnvironmentInfo(): array
    {
        return [
            'php_version' => PHP_VERSION,
            'laravel_version' => app()->version(),
            'app_env' => app()->environment(),
            'debug_mode' => config('app.debug'),
            'app_url' => config('app.url'),
        ];
    }

    /**
     * Check database connection
     */
    private function checkDatabase(): array
    {
        try {
            DB::connection()->getPdo();

            return [
                'status' => 'healthy',
                'message' => 'Database connection is active.',
                'connection' => config('database.default'),
            ];
        } catch (\Exception $e) {
            return [
                'status' => 'error',
                'message' => 'Database connection failed: '.$e->getMessage(),
            ];
        }
    }

    /**
     * Check email configuration
     */
    private function checkEmail(): array
    {
        $mailer = config('mail.default');
        $fromAddress = config('mail.from.address');

        $status = 'healthy';
        $message = "Email system is using '{$mailer}' mailer.";

        // Check if DB settings exist (based on AppServiceProvider logic)
        $hasDbConfig = ! empty(config('mail.mailers.smtp_db.host')) && config('mail.mailers.smtp_db.host') !== '127.0.0.1';

        if ($mailer === 'log') {
            $status = 'warning';
            $message = 'Emails are currently being logged instead of sent (LOG driver).';
        } elseif ($mailer === 'failover') {
            if (! $hasDbConfig) {
                $status = 'warning';
                $message = 'Failover is active but primary database SMTP credentials are empty.';
            }
        }

        return [
            'status' => $status,
            'message' => $message,
            'mailer' => $mailer,
            'from' => $fromAddress,
        ];
    }

    /**
     * Check queue status
     */
    private function checkQueue(): array
    {
        try {
            $pendingJobs = DB::table('jobs')->count();
            $failedJobs = DB::table('failed_jobs')->count();

            return [
                'status' => $pendingJobs > 50 || $failedJobs > 20 ? 'warning' : 'healthy',
                'message' => "{$pendingJobs} pending jobs, {$failedJobs} failed jobs.",
                'pending_count' => $pendingJobs,
                'failed_count' => $failedJobs,
                'connection' => config('queue.default'),
            ];
        } catch (\Exception $e) {
            return [
                'status' => 'error',
                'message' => 'Could not check queue status: '.$e->getMessage(),
            ];
        }
    }

    /**
     * Retry all failed jobs
     */
    public function retryFailedJobs(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! $user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        try {
            // Use 'uuid' instead of 'id' because the queue:retry command in some 
            // MySQL environments causes a "Truncated incorrect DOUBLE value" error
            // when it tries to match the string UUID column against a numeric ID.
            $failedJobUuids = DB::table('failed_jobs')->pluck('uuid');
            $successCount = 0;
            $failCount = 0;

            if ($failedJobUuids->isEmpty()) {
                return response()->json([
                    'status' => 'success',
                    'message' => 'No failed jobs to retry.',
                ]);
            }

            foreach ($failedJobUuids as $uuid) {
                try {
                    // Retry individual job by UUID
                    \Illuminate\Support\Facades\Artisan::call('queue:retry', ['id' => [$uuid]]);
                    $successCount++;
                } catch (\Throwable $e) {
                    \Illuminate\Support\Facades\Log::warning("SystemHealth: Failed to retry job {$uuid}. Error: " . $e->getMessage());
                    $failCount++;
                }
            }

            $message = "Retry process complete. {$successCount} jobs re-queued.";
            if ($failCount > 0) {
                $message .= " {$failCount} jobs skipped (likely due to deleted records or database mismatch).";
            }

            return response()->json([
                'status' => 'success',
                'message' => $message,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to initiate retry: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Restart queue workers
     */
    public function restartQueue(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! $user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        try {
            \Illuminate\Support\Facades\Artisan::call('queue:restart');

            return response()->json([
                'status' => 'success',
                'message' => 'Queue restart signal sent. Workers will reload after completing their current job.',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to restart queue: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Clear all pending jobs from the queue
     */
    public function clearQueue(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! $user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        try {
            $connection = config('queue.default');
            \Illuminate\Support\Facades\Artisan::call('queue:clear', ['connection' => $connection, '--force' => true]);

            return response()->json([
                'status' => 'success',
                'message' => 'Pending queue has been cleared.',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to clear queue: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Flush all failed jobs from the database
     */
    public function flushFailedJobs(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! $user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        try {
            \Illuminate\Support\Facades\Artisan::call('queue:flush');

            return response()->json([
                'status' => 'success',
                'message' => 'Failed jobs record has been flushed.',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to flush failed jobs: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get recent failed email jobs
     */
    public function getEmailLogs(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! ($user->isAdmin() || $user->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        try {
            $logs = DB::table('failed_jobs')
                ->where(function ($query) {
                    $query->where('payload', 'like', '%Mail%')
                          ->orWhere('payload', 'like', '%Notification%');
                })
                ->orderByDesc('failed_at')
                ->limit(20)
                ->get()
                ->map(function ($job) {
                    $payload = json_decode($job->payload, true);
                    $displayName = $payload['displayName'] ?? 'Unknown Job';

                    // Extract short error message from exception
                    $exception = $job->exception;
                    $shortError = explode("\n", $exception)[0];

                    return [
                        'id' => $job->uuid ?? $job->id,
                        'job' => $displayName,
                        'failed_at' => $job->failed_at,
                        'error' => $shortError,
                        'queue' => $job->queue,
                    ];
                });

            return response()->json([
                'status' => 'success',
                'data' => $logs,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to fetch email logs: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Check storage accessibility
     */
    private function checkStorage(): array
    {
        $disks = ['public', 'local'];
        $results = [];
        $overallStatus = 'healthy';

        foreach ($disks as $disk) {
            try {
                $testFile = 'health-check-'.time().'.txt';
                Storage::disk($disk)->put($testFile, 'health check');
                Storage::disk($disk)->delete($testFile);
                $results[$disk] = 'writable';
            } catch (\Exception $e) {
                $results[$disk] = 'unwritable';
                $overallStatus = 'error';
            }
        }

        return [
            'status' => $overallStatus,
            'message' => $overallStatus === 'healthy' ? 'All monitored storage disks are writable.' : 'Some storage disks are not writable.',
            'disks' => $results,
        ];
    }

    /**
     * Check cache status
     */
    private function checkCache(): array
    {
        try {
            Cache::put('health_check', true, 10);
            $val = Cache::get('health_check');
            Cache::forget('health_check');

            return [
                'status' => $val ? 'healthy' : 'error',
                'message' => $val ? 'Cache is working correctly.' : 'Cache read/write failed.',
                'driver' => config('cache.default'),
            ];
        } catch (\Exception $e) {
            return [
                'status' => 'error',
                'message' => 'Cache check failed: '.$e->getMessage(),
            ];
        }
    }

    /**
     * Check log files
     */
    private function checkLogs(): array
    {
        $logFile = storage_path('logs/laravel.log');

        if (! file_exists($logFile)) {
            return [
                'status' => 'healthy',
                'message' => 'System log file does not exist yet.',
                'size' => '0 B',
            ];
        }

        $size = filesize($logFile);
        $sizeFormatted = $this->formatBytes($size);

        return [
            'status' => $size > 100 * 1024 * 1024 ? 'warning' : 'healthy', // Warn if > 100MB
            'message' => 'System log is active and writable.',
            'size' => $sizeFormatted,
            'path' => 'storage/logs/laravel.log',
        ];
    }

    /**
     * Helper to format bytes
     */
    private function formatBytes($bytes, $precision = 2): string
    {
        $units = ['B', 'KB', 'MB', 'GB', 'TB'];

        $bytes = max($bytes, 0);
        $pow = floor(($bytes ? log($bytes) : 0) / log(1024));
        $pow = min($pow, count($units) - 1);

        $bytes /= pow(1024, $pow);

        return round($bytes, $precision).' '.$units[$pow];
    }
}
