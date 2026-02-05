<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class DebugDashboard extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'debug:dashboard';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Debug dashboard data visibility';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info("Starting Debug...");

        $user = \App\Models\User::where('email', 'like', '%candidate%')->first() 
               ?? \App\Models\User::has('jobApplications')->first() 
               ?? \App\Models\User::latest()->first();
        
        if (!$user) {
            $this->error("No users found.");
            return;
        }

        $this->line("User: {$user->name} ({$user->email}) [ID: {$user->id}]");

        // 1. Jobs
        $activeJobs = \App\Models\JobListing::where('status', 'active')
            ->where(function ($q) {
                $q->whereNull('expires_at')->orWhere('expires_at', '>', now());
            })->count();
        $this->line("Active Valid Jobs: $activeJobs");

        $allJobs = \App\Models\JobListing::count();
        $this->line("Total Jobs (DB): $allJobs");

        // 2. Applications
        $applications = \App\Models\JobApplication::where('applicant_id', $user->id)->get();
        $this->line("User Applications: " . $applications->count());
        $appliedIds = $applications->pluck('job_id')->toArray();
        $this->line("Applied Job IDs: " . implode(', ', $appliedIds));

        // 3. Recommended availability
        $availableForRec = \App\Models\JobListing::where('status', 'active')
            ->where(function ($q) {
                $q->whereNull('expires_at')->orWhere('expires_at', '>', now());
            })
            ->whereNotIn('id', $appliedIds)
            ->count();
        $this->line("Jobs available for recommendation (Active - Applied): $availableForRec");

        // 4. Interviews
        $interviews = \App\Models\Interview::whereHas('application', fn($q) => $q->where('applicant_id', $user->id))->get();
        $this->line("Interviews found via relation: " . $interviews->count());
        foreach($interviews as $i) {
            $this->line(" - ID: {$i->id}, Scheduled: {$i->scheduled_at}, Status: {$i->status}");
        }

        // 5. Check 'interviewed' applications linkage
        $intApps = $applications->where('status', 'interviewed');
        $this->line("Applications with status 'interviewed': " . $intApps->count());
        foreach($intApps as $app) {
            $hasInt = $app->interview()->exists();
            $this->line(" - App ID {$app->id}: Has Interview Record? " . ($hasInt ? "YES" : "NO"));
        }
    }
}
