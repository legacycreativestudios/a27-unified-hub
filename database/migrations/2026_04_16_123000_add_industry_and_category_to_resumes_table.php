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
            if (! Schema::hasColumn('resumes', 'job_industry_id')) {
                $table->foreignId('job_industry_id')->nullable()->after('user_id')->constrained('job_industries')->onDelete('set null');
            }
            if (! Schema::hasColumn('resumes', 'job_category_ids')) {
                $table->json('job_category_ids')->nullable()->after('job_industry_id');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('resumes', function (Blueprint $table) {
            $table->dropForeign(['job_industry_id']);
            $table->dropColumn(['job_industry_id', 'job_category_ids']);
        });
    }
};
