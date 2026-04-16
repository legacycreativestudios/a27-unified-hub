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
            if (! Schema::hasColumn('resumes', 'preferred_job_type')) {
                $table->json('preferred_job_type')->nullable()->after('social_links');
            }
            if (! Schema::hasColumn('resumes', 'experience_level')) {
                $table->string('experience_level')->nullable()->after('preferred_job_type');
            }
            if (! Schema::hasColumn('resumes', 'education_level')) {
                $table->json('education_level')->nullable()->after('experience_level'); // Summary levels
            }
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
