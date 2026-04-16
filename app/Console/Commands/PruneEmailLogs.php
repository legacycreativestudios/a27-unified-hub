<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class PruneEmailLogs extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'email:prune-logs {--days=30 : Number of days to retain logs}';

    protected $description = 'Prune email logs older than X days';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $days = $this->option('days');
        $date = now()->subDays($days);

        $count = \App\Models\EmailLog::where('created_at', '<', $date)->delete();

        $this->info("Pruned {$count} email logs older than {$days} days.");
    }
}
