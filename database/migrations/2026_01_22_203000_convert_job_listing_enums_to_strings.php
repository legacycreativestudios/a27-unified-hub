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
            $table->string('job_type')->default('full-time')->change();
            $table->string('experience_level')->default('mid')->change();
            $table->string('status')->default('draft')->change();
            $table->string('package')->default('basic')->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('job_listings', function (Blueprint $table) {
            $table->enum('job_type', ['full-time', 'part-time', 'contract', 'remote', 'internship'])->default('full-time')->change();
            $table->enum('experience_level', ['entry', 'mid', 'senior', 'executive'])->default('mid')->change();
            $table->enum('status', ['draft', 'pending_payment', 'pending_approval', 'active', 'closed', 'filled', 'expired'])->default('draft')->change();
            $table->enum('package', ['basic', 'featured', 'premium'])->default('basic')->change();
        });
    }
};
