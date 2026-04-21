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
     * Restores AI evaluation narratives and normalizes match scores for all existing applications.
     */
    public function up(): void
    {
        try {
            $vettingService = app(VettingService::class);
            
            // Use chunking to be memory-efficient on production environments
            JobApplication::with(['job', 'resume'])->chunk(100, function ($applications) use ($vettingService) {
                foreach ($applications as $application) {
                    try {
                        if (!$application->job) {
                            continue;
                        }

                        // Resolve the best available resume data (primary or snapshot)
                        $resumeModel = $application->resume;
                        if (!$resumeModel && is_array($application->resume_snapshot)) {
                            $resumeModel = new Resume();
                            $resumeModel->forceFill($application->resume_snapshot);
                        }

                        if ($resumeModel) {
                            // Rerun the analysis using the updated logic in VettingService
                            $analysis = $vettingService->analyzeApplication($application->job, $resumeModel, [
                                'expected_salary' => $application->expected_salary,
                                'available_from' => $application->available_from,
                            ]);

                            // Update the application record with normalized scores and restored reasoning
                            $application->update([
                                'match_score'    => $analysis['score'],
                                'confidence'     => $analysis['confidence'],
                                'match_breakdown' => $analysis['breakdown'],
                                'vetting_notes'   => $analysis['flags']
                            ]);
                        }
                    } catch (\Throwable $e) {
                        Log::error("Failed to repair JobApplication ID: {$application->id}. Error: " . $e->getMessage());
                    }
                }
            });
        } catch (\Throwable $e) {
            Log::critical("Major failure during JobApplication repair migration: " . $e->getMessage());
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Logic intentionally left empty as data normalization fixes are not reversible.
    }
};
