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
        Schema::create('design_projects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('assigned_designer_id')->nullable()->constrained('users')->nullOnDelete();
            $table->enum('project_type', ['full_design', 'consultation', 'renovation', 'styling'])->default('consultation');
            $table->string('property_type'); // apartment, house, office, commercial
            $table->json('rooms')->nullable(); // Array of rooms to design
            $table->string('budget_range')->nullable();
            $table->json('style_preferences')->nullable(); // modern, minimalist, traditional, etc.
            $table->text('description');
            $table->string('address')->nullable();
            $table->string('city')->nullable();
            $table->json('inspiration_images')->nullable();
            $table->enum('status', [
                'inquiry',
                'consultation_pending',
                'consultation_booked',
                'consultation_completed',
                'proposal_sent',
                'proposal_accepted',
                'in_progress',
                'completed',
                'cancelled',
            ])->default('inquiry');
            $table->decimal('quoted_amount', 15, 2)->nullable();
            $table->decimal('paid_amount', 15, 2)->default(0);
            $table->text('admin_notes')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'status']);
            $table->index(['assigned_designer_id', 'status']);
            $table->index('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('design_projects');
    }
};
