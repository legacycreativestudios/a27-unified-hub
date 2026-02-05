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
            if (Schema::hasColumn('job_listings', 'skills')) {
                 // Try to drop index if exists (heuristic)
                 try {
                     $table->dropIndex(['skills']);
                 } catch (\Throwable $e) {}
                 
                 $table->dropColumn('skills');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('job_listings', function (Blueprint $table) {
            $table->text('skills')->nullable();
        });
    }
};
