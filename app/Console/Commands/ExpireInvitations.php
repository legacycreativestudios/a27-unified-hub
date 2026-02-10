<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\JobInvitation;
use Carbon\Carbon;

class ExpireInvitations extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'invitations:expire';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Expire pending job invitations older than 30 days';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $threshold = Carbon::now()->subDays(30);
        
        $count = JobInvitation::where('status', JobInvitation::STATUS_PENDING)
            ->where('created_at', '<', $threshold)
            ->update(['status' => JobInvitation::STATUS_EXPIRED]);

        $this->info("Expired {$count} invitations.");
    }
}
