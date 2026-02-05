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
        Schema::create('property_viewings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('property_id')->constrained()->onDelete('cascade');
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('agent_id')->nullable()->constrained('users')->nullOnDelete();
            $table->date('preferred_date');
            $table->string('preferred_time')->nullable();
            $table->date('confirmed_date')->nullable();
            $table->string('confirmed_time')->nullable();
            $table->enum('status', ['requested', 'confirmed', 'rescheduled', 'completed', 'cancelled', 'no_show'])->default('requested');
            $table->text('user_notes')->nullable();
            $table->text('agent_notes')->nullable();
            $table->text('feedback')->nullable(); // User feedback after viewing
            $table->boolean('interested')->nullable(); // User expressed interest after viewing
            $table->timestamps();

            $table->index(['property_id', 'status']);
            $table->index(['user_id', 'status']);
            $table->index(['agent_id', 'status']);
            $table->index(['preferred_date', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('property_viewings');
    }
};
