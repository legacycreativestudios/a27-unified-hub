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
        Schema::table('job_listings', function (Blueprint $table) {
            // Check if index exists before adding (mostly for SQLite/testing safety, but explicit names help MySQL too)
            // Using smalled index names to prevent length errors
            $table->index('status', 'idx_jobs_status');
            $table->index('employer_id', 'idx_jobs_employer');
        });

        Schema::table('job_applications', function (Blueprint $table) {
            $table->index('job_id', 'idx_apps_job');
            $table->index('applicant_id', 'idx_apps_applicant');
            $table->index('status', 'idx_apps_status');
        });

        Schema::table('cleaning_bookings', function (Blueprint $table) {
            $table->index('user_id', 'idx_cleaning_user');
            $table->index('status', 'idx_cleaning_status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('job_listings', function (Blueprint $table) {
            $table->dropIndex('idx_jobs_status');
            $table->dropIndex('idx_jobs_employer');
        });

        Schema::table('job_applications', function (Blueprint $table) {
            $table->dropIndex('idx_apps_job');
            $table->dropIndex('idx_apps_applicant');
            $table->dropIndex('idx_apps_status');
        });

        Schema::table('cleaning_bookings', function (Blueprint $table) {
            $table->dropIndex('idx_cleaning_user');
            $table->dropIndex('idx_cleaning_status');
        });
    }
};
