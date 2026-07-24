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
        Log::info('RecalculateRoleRelevanceVettingScores: Starting recalculation with role relevance...');

        try {
            $vettingService = app(VettingService::class);

            JobApplication::with(['job', 'resume'])
                ->where(function ($q) {
                    $q->whereNotNull('resume_id')->orWhereNotNull('resume_snapshot');
                })
                ->chunkById(100, function ($applications) use ($vettingService) {
                    foreach ($applications as $app) {
                        $resume = $app->resume;

                        if (! $resume && $app->resume_snapshot) {
                            $resume = new Resume();
                            $resume->forceFill($app->resume_snapshot);
                        }

                        if (! $app->job || ! $resume) {
                            continue;
                        }

                        try {
                            $analysis = $vettingService->analyzeApplication($app->job, $resume, [
                                'expected_salary' => $app->expected_salary,
                                'available_from' => $app->available_from,
                            ]);

                            $app->update([
                                'match_score' => $analysis['score'],
                                'vetting_notes' => $analysis['flags'],
                            ]);
                        } catch (\Throwable $e) {
                            Log::error("RecalculateRoleRelevanceVettingScores: Error on app ID {$app->id}: " . $e->getMessage());
                        }
                    }
                });

            Log::info('RecalculateRoleRelevanceVettingScores: Recalculation completed successfully.');
        } catch (\Throwable $e) {
            Log::error('RecalculateRoleRelevanceVettingScores: Failure: ' . $e->getMessage());
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // No-op
    }
};
