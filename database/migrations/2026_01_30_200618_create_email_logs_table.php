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
        Schema::create('email_logs', function (Blueprint $table) {
            $table->id();
            $table->string('recipient');
            $table->string('subject')->nullable();
            $table->string('template_name')->nullable();
            $table->string('status')->default('queued'); // queued, sending, sent, failed
            $table->text('error_message')->nullable();
            $table->json('payload')->nullable(); // Metadata/Data passed to the view
            $table->string('job_id')->nullable(); // Queue Job ID
            $table->timestamps();

            $table->index('recipient');
            $table->index('status');
            $table->index('created_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('email_logs');
    }
};
