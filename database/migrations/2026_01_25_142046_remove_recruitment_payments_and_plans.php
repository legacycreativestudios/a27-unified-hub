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
        Schema::dropIfExists('employer_subscriptions');
        Schema::dropIfExists('recruitment_plans');

        Schema::table('job_listings', function (Blueprint $table) {
            $table->dropColumn(['package', 'amount_paid']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // We cannot easily recreate the dropped tables with data, but we can recreate structure.
        // For now, allow rollback to fail or create empty tables if needed.
        // Simplified rollback for dev environment:
        
        Schema::create('recruitment_plans', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->decimal('price', 10, 2);
            // ... strict rollback not fully implemented as data is lost
            $table->timestamps();
        });

         Schema::table('job_listings', function (Blueprint $table) {
            $table->string('package')->default('standard');
            $table->decimal('amount_paid', 10, 2)->default(0);
        });
    }
};
