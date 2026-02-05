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
        Schema::create('employer_subscriptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('plan_id')->constrained('recruitment_plans');
            
            $table->dateTime('starts_at');
            $table->dateTime('ends_at');
            $table->dateTime('cancelled_at')->nullable();
            
            $table->string('status')->default('active'); // active, expired, cancelled
            
            // Usage Tracking
            $table->integer('jobs_posted_count')->default(0);
            $table->integer('featured_posted_count')->default(0);
            
            // Snapshot of limits at time of purchase (in case plan changes)
            $table->integer('job_limit'); 
            $table->integer('featured_limit');
            
            $table->decimal('price_paid', 12, 2);
            
            $table->timestamps();
            
            // Only one active subscription per user ideally, but we'll index user_id/status
            $table->index(['user_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('employer_subscriptions');
    }
};
