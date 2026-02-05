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
        Schema::table('properties', function (Blueprint $table) {
            $table->string('title_type')->nullable()->after('status');
            $table->string('survey_plan_number')->nullable()->after('title_type');
            $table->string('legal_status')->default('freehold')->after('survey_plan_number'); // freehold, leasehold
            $table->string('valuation_report_path')->nullable()->after('legal_status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('properties', function (Blueprint $table) {
            $table->dropColumn(['title_type', 'survey_plan_number', 'legal_status', 'valuation_report_path']);
        });
    }
};
