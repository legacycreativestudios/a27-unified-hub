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
        Schema::create('activities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('type'); // job_application, property_saved, cleaning_booking, interior_design
            $table->string('title');
            $table->text('description')->nullable();
            $table->enum('status', ['pending', 'upcoming', 'completed'])->default('pending');
            $table->json('metadata')->nullable();
            $table->timestamp('activity_date')->nullable();
            $table->timestamps();

            // Indexes for better query performance
            $table->index(['user_id', 'type']);
            $table->index(['user_id', 'status']);
            $table->index('created_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('activities');
    }
};
