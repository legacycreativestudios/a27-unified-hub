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
        Schema::create('cleaning_bookings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('assigned_staff_id')->nullable()->constrained('users')->nullOnDelete();
            $table->enum('service_type', ['regular', 'deep', 'move_in', 'move_out', 'office'])->default('regular');
            $table->string('address');
            $table->string('city')->nullable();
            $table->string('state')->nullable();
            $table->date('date');
            $table->string('time_slot'); // e.g., "09:00", "14:00"
            $table->integer('duration_hours')->default(3);
            $table->text('special_instructions')->nullable();
            $table->decimal('price', 15, 2);
            $table->enum('status', [
                'pending_payment',
                'confirmed',
                'assigned',
                'in_progress',
                'completed',
                'cancelled',
                'refunded',
            ])->default('pending_payment');
            $table->string('payment_reference')->nullable();
            $table->integer('rating')->nullable(); // 1-5
            $table->text('review')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'status']);
            $table->index(['assigned_staff_id', 'status']);
            $table->index(['date', 'status']);
            $table->index('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cleaning_bookings');
    }
};
