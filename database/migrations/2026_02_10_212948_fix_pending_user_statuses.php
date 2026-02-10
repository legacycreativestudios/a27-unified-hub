<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Update users who are 'pending' but NOT an upgrade request (upgrade_requested_at is null)
        // Set them to 'invited'
        \Illuminate\Support\Facades\DB::table('users')
            ->where('verification_status', 'pending')
            ->whereNull('upgrade_requested_at')
            ->update(['verification_status' => 'invited']);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Revert 'invited' status back to 'pending'
        \Illuminate\Support\Facades\DB::table('users')
            ->where('verification_status', 'invited')
            ->update(['verification_status' => 'pending']);
    }
};
