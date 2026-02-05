<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\JobApplication;
use App\Models\Resume;
use App\Services\VettingService;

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
        $query = JobApplication::with(['job', 'resume'])->whereNotNull('resume_id');

        if (!$this->option('force')) {
            $query->whereNull('match_score');
        }

        $count = $query->count();
        if ($count === 0) {
            $this->info("No applications need analysis.");
            return;
        }

        $this->info("Analyzing {$count} applications...");

        $bar = $this->output->createProgressBar($count);
        $bar->start();

        foreach ($query->cursor() as $app) {
            if (!$app->job || !$app->resume) {
                $bar->advance();
                continue;
            }

            try {
                $analysis = $this->vettingService->analyzeApplication($app->job, $app->resume);
                
                $app->update([
                    'match_score' => $analysis['score'],
                    'vetting_notes' => $analysis['flags']
                ]);

            } catch (\Exception $e) {
                // Log but continue
                $this->error("Error ID {$app->id}: " . $e->getMessage());
            }

            $bar->advance();
        }

        $bar->finish();
        $this->newLine();
        $this->info("Analysis Complete!");
    }
}
