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
        Schema::disableForeignKeyConstraints();
        Schema::dropIfExists('employer_subscriptions');
        Schema::dropIfExists('recruitment_plans');
        Schema::enableForeignKeyConstraints();
        
        Schema::table('job_listings', function (Blueprint $table) {
            if (Schema::hasColumn('job_listings', 'package')) {
                $table->dropColumn('package');
            }
            if (Schema::hasColumn('job_listings', 'amount_paid')) {
                 $table->dropColumn('amount_paid');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // This is a destructive migration, but we can attempt to restore structure
        Schema::create('recruitment_plans', function (Blueprint $table) {
             $table->id();
             $table->string('name');
             $table->timestamps();
        });
    }
};
