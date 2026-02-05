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
            $table->foreignId('job_industry_id')->nullable()->after('employer_id')->constrained('job_industries')->nullOnDelete();
            $table->foreignId('work_mode_id')->nullable()->after('job_industry_id')->constrained('work_modes')->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('job_listings', function (Blueprint $table) {
            $table->dropForeign(['job_industry_id']);
            $table->dropForeign(['work_mode_id']);
            $table->dropColumn(['job_industry_id', 'work_mode_id']);
        });
    }
};
