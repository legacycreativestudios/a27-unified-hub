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
            $table->json('screening_questions')->nullable()->after('screening_criteria');
        });

        Schema::table('job_applications', function (Blueprint $table) {
            $table->json('screening_answers')->nullable()->after('screening_score');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('job_listings', function (Blueprint $table) {
            $table->dropColumn('screening_questions');
        });

        Schema::table('job_applications', function (Blueprint $table) {
            $table->dropColumn('screening_answers');
        });
    }
};
