<?php

namespace App\Console\Commands;

use App\Models\JobApplication;
use App\Services\VettingService;
use Illuminate\Console\Command;

class AnalyzeApplications extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'vetting:analyze-all {--force : Force re-analysis of already scored applications}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Run vetting analysis on all existing job applications';

    protected $vettingService;

    public function __construct(VettingService $vettingService)
    {
        parent::__construct();
        $this->vettingService = $vettingService;
    }

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $query = JobApplication::with(['job', 'resume'])
            ->where(function($q) {
                $q->whereNotNull('resume_id')->orWhereNotNull('resume_snapshot');
            });

        if (! $this->option('force')) {
            $query->whereNull('match_score');
        }

        $count = $query->count();
        if ($count === 0) {
            $this->info('No applications need analysis.');

            return;
        }

        $this->info("Analyzing {$count} applications...");

        $bar = $this->output->createProgressBar($count);
        $bar->start();

        foreach ($query->cursor() as $app) {
            $resume = $app->resume;
            
            // Fallback to snapshot if primary resume is missing
            if (!$resume && $app->resume_snapshot) {
                $resume = new \App\Models\Resume();
                $resume->forceFill($app->resume_snapshot);
            }

            if (! $app->job || ! $resume) {
                $bar->advance();

                continue;
            }

            try {
                $analysis = $this->vettingService->analyzeApplication($app->job, $resume, [
                    'expected_salary' => $app->expected_salary,
                    'available_from' => $app->available_from,
                ]);

                $app->update([
                    'match_score' => $analysis['score'],
                    'vetting_notes' => $analysis['flags'],
                ]);

            } catch (\Exception $e) {
                // Log but continue
                $this->error("Error ID {$app->id}: ".$e->getMessage());
            }

            $bar->advance();
        }

        $bar->finish();
        $this->newLine();
        $this->info('Analysis Complete!');
    }
}
