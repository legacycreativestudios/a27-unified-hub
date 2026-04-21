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
        Schema::table('job_applications', function (Blueprint $table) {
            if (! Schema::hasColumn('job_applications', 'confidence')) {
                $table->integer('confidence')->default(0)->after('match_score');
            }
            if (! Schema::hasColumn('job_applications', 'match_breakdown')) {
                $table->json('match_breakdown')->nullable()->after('confidence');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('job_applications', function (Blueprint $table) {
            $table->dropColumn(['confidence', 'match_breakdown']);
        });
    }
};
