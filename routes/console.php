<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

use Illuminate\Support\Facades\Schedule;

Schedule::command('app:send-interview-reminders')->everyMinute();
Schedule::command('email:prune-logs')->daily();
Schedule::command('queue:prune-failed --hours=72')->daily();
Schedule::command('sanctum:prune-expired --hours=24')->daily();
Schedule::command('queue:work --stop-when-empty')->everyMinute()->withoutOverlapping();
Schedule::command('invitations:expire')->daily();

// Automated Cache Clearing
Schedule::call(function () {
    $frequency = \App\Models\RecruitmentSetting::where('key', 'cache_auto_clear_frequency')->value('value');

    if ($frequency) {
        $shouldRun = false;
        $now = now();

        switch ($frequency) {
            case 'hourly':
                if ($now->minute === 0) {
                    $shouldRun = true;
                }
                break;
            case 'daily':
                if ($now->hour === 0 && $now->minute === 0) {
                    $shouldRun = true;
                }
                break;
            case 'weekly':
                if ($now->isMonday() && $now->hour === 0 && $now->minute === 0) {
                    $shouldRun = true;
                }
                break;
        }

        if ($shouldRun) {
            \Illuminate\Support\Facades\Artisan::call('optimize:clear');
            \Illuminate\Support\Facades\Log::info("Automated cache clearing executed ([{$frequency}] schedule).");
        }
    }
})->everyMinute(); // Check every minute to match exact times

// Automatically close active jobs older than 30 days
Schedule::call(function () {
    $count = \App\Models\JobListing::where('status', 'active')
        ->where('published_at', '<', now()->subDays(30))
        ->update(['status' => 'closed']);

    if ($count > 0) {
        \Illuminate\Support\Facades\Log::info("Auto-closed {$count} active jobs older than 30 days.");
    }
})->daily();

