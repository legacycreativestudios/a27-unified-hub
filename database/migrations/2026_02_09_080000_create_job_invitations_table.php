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
        Schema::create('job_invitations', function (Blueprint $col) {
            $col->id();
            $col->foreignId('job_id')->constrained('job_listings')->onDelete('cascade');
            $col->foreignId('employer_id')->constrained('users')->onDelete('cascade');
            $col->foreignId('candidate_id')->constrained('users')->onDelete('cascade');
            $col->string('status')->default('pending'); // pending, accepted, rejected, expired
            $col->text('message')->nullable();
            $col->timestamps();
            
            $col->index(['job_id', 'candidate_id']);
            $col->index('employer_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('job_invitations');
    }
};
