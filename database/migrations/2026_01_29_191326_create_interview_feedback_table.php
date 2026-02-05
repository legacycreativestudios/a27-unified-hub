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
        Schema::create('interview_feedback', function (Blueprint $table) {
            $table->id();
            $table->foreignId('interview_id')->constrained('interviews')->onDelete('cascade');
            $table->integer('rating')->unsigned(); // 1-5 overall
            $table->integer('technical_rating')->unsigned()->nullable();
            $table->integer('cultural_rating')->unsigned()->nullable();
            $table->text('feedback')->nullable();
            $table->string('decision')->nullable(); // shortlist, hire, reject, next_round
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('interview_feedback');
    }
};
