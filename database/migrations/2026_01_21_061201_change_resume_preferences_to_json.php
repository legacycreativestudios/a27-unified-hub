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
            // Change string(255) to text/json for array storage
            $table->text('preferred_job_type')->nullable()->change();
            $table->text('education_level')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('resumes', function (Blueprint $table) {
            $table->string('preferred_job_type')->nullable()->change();
            $table->string('education_level')->nullable()->change();
        });
    }
};
