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
            $table->index(['status', 'created_at'], 'idx_jobs_status_date');
        });

        Schema::table('job_applications', function (Blueprint $table) {
            $table->index(['status', 'created_at'], 'idx_apps_status_date');
        });

        Schema::table('recruitment_activities', function (Blueprint $table) {
            $table->index('created_at', 'idx_activities_date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('job_listings', function (Blueprint $table) {
            $table->dropIndex('idx_jobs_status_date');
        });

        Schema::table('job_applications', function (Blueprint $table) {
            $table->dropIndex('idx_apps_status_date');
        });

        Schema::table('recruitment_activities', function (Blueprint $table) {
            $table->dropIndex('idx_activities_date');
        });
    }
};
