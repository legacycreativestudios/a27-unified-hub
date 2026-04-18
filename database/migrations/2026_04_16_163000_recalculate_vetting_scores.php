<?php

use App\Models\JobApplication;
use App\Models\Resume;
use App\Services\VettingService;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Log;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Log::info('RecalculateVettingScores: Starting recalculation of all vetting scores...');

        try {
            $vettingService = app(VettingService::class);
            
            // Use cursor for memory efficiency
            JobApplication::with(['job', 'resume'])
                ->where(function($q) {
                    $q->whereNotNull('resume_id')->orWhereNotNull('resume_snapshot');
                })
                ->chunkById(100, function ($applications) use ($vettingService) {
                    foreach ($applications as $app) {
                        $resume = $app->resume;
                        
                        // Fallback to snapshot if primary resume is missing
                        if (!$resume && $app->resume_snapshot) {
                            $resume = new Resume();
                            $resume->forceFill($app->resume_snapshot);
                        }

                        if (! $app->job || ! $resume) {
                            continue;
                        }

                        try {
                            $analysis = $vettingService->analyzeApplication($app->job, $resume);

                            $app->update([
                                'match_score' => $analysis['score'],
                                'vetting_notes' => $analysis['flags'],
                            ]);
                        } catch (\Exception $e) {
                            Log::error("RecalculateVettingScores: Error on application ID {$app->id}: " . $e->getMessage());
                        }
                    }
                });

            Log::info('RecalculateVettingScores: Recalculation completed successfully.');
        } catch (\Throwable $e) {
            Log::error('RecalculateVettingScores: Critical failure: ' . $e->getMessage());
            // We don't want the migration to fail and block deployment if some data is messy,
            // but we do want to know it failed.
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // No reversal needed as this is a data refresh
    }
};
