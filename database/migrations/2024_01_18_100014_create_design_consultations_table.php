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
        Schema::create('design_consultations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('design_projects')->onDelete('cascade');
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('designer_id')->nullable()->constrained('users')->nullOnDelete();
            $table->date('date');
            $table->string('time');
            $table->enum('type', ['virtual', 'in_person'])->default('virtual');
            $table->string('meeting_link')->nullable();
            $table->string('location')->nullable();
            $table->decimal('price', 15, 2);
            $table->string('payment_reference')->nullable();
            $table->enum('status', ['pending_payment', 'confirmed', 'completed', 'cancelled', 'no_show'])->default('pending_payment');
            $table->text('notes')->nullable();
            $table->text('outcome')->nullable(); // Notes after consultation
            $table->timestamps();

            $table->index(['project_id', 'status']);
            $table->index(['user_id', 'status']);
            $table->index(['designer_id', 'date']);
            $table->index(['date', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('design_consultations');
    }
};
