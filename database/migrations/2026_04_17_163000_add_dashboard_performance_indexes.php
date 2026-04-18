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
        Schema::table('notifications', function (Blueprint $table) {
            $table->index(['notifiable_id', 'notifiable_type', 'read_at'], 'idx_notifications_dashboard');
        });

        Schema::table('job_applications', function (Blueprint $table) {
            $table->index(['applicant_id', 'status'], 'idx_job_apps_applicant_status');
            $table->index(['job_id', 'status'], 'idx_job_apps_job_status');
        });

        Schema::table('interviews', function (Blueprint $table) {
            $table->index(['scheduled_at', 'status'], 'idx_interviews_scheduled_status');
        });

        Schema::table('invoices', function (Blueprint $table) {
            $table->index(['user_id', 'status', 'due_date'], 'idx_invoices_user_dashboard');
        });

        Schema::table('cleaning_bookings', function (Blueprint $table) {
            $table->index(['user_id', 'status', 'date'], 'idx_cleanings_user_dashboard');
        });

        Schema::table('job_listings', function (Blueprint $table) {
            $table->index(['employer_id', 'status'], 'idx_jobs_employer_status');
        });
        
        Schema::table('properties', function (Blueprint $table) {
            $table->index(['agent_id', 'status'], 'idx_properties_agent_dashboard');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('notifications', function (Blueprint $table) {
            $table->dropIndex('idx_notifications_dashboard');
        });

        Schema::table('job_applications', function (Blueprint $table) {
            $table->dropIndex('idx_job_apps_applicant_status');
            $table->dropIndex('idx_job_apps_job_status');
        });

        Schema::table('interviews', function (Blueprint $table) {
            $table->dropIndex('idx_interviews_scheduled_status');
        });

        Schema::table('invoices', function (Blueprint $table) {
            $table->dropIndex('idx_invoices_user_dashboard');
        });

        Schema::table('cleaning_bookings', function (Blueprint $table) {
            $table->dropIndex('idx_cleanings_user_dashboard');
        });

        Schema::table('job_listings', function (Blueprint $table) {
            $table->dropIndex('idx_jobs_employer_status');
        });
        
        Schema::table('properties', function (Blueprint $table) {
            $table->dropIndex('idx_properties_agent_dashboard');
        });
    }
};
