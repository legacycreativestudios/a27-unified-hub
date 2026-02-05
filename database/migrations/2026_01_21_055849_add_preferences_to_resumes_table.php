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
        Schema::table('resumes', function (Blueprint $table) {
            $table->string('preferred_job_type')->nullable(); // e.g. full-time, part-time
            $table->string('experience_level')->nullable(); // e.g. entry-level, senior
            $table->string('education_level')->nullable(); // e.g. bachelors, masters
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('resumes', function (Blueprint $table) {
            $table->dropColumn(['preferred_job_type', 'experience_level', 'education_level']);
        });
    }
};
