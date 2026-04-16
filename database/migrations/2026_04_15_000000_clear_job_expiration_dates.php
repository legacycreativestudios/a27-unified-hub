<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Set expires_at to NULL for all jobs that are already expired or were forced into the 30-day window
        // 2. Ensure their status is reset to 'active' if they were marked as 'expired'
        DB::table('job_listings')
            ->where('status', 'expired')
            ->orWhere('expires_at', '<', now())
            ->update([
                'expires_at' => null,
                'status' => 'active',
            ]);

        // Note: For jobs that have a genuine manually set future deadline, we might want to keep them,
        // but the easiest way to "release all expired jobs" as requested is to clear the dates.
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Migration is primarily data cleanup/restoration, reversing it wouldn't be simple without a backup of previous expires_at values.
    }
};
