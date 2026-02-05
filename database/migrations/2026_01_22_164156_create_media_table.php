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
        Schema::create('media', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('filename');
            $table->string('original_name');
            $table->string('path')->nullable(); // null for external URLs
            $table->string('disk')->default('public');
            $table->string('mime_type');
            $table->unsignedBigInteger('size')->default(0); // bytes
            $table->string('alt_text')->nullable();
            $table->string('title')->nullable();
            $table->text('description')->nullable();
            $table->json('metadata')->nullable(); // dimensions, duration, etc.
            $table->string('collection')->default('default'); // For grouping
            $table->string('external_url')->nullable(); // For linking external images
            $table->boolean('is_external')->default(false);
            $table->timestamps();

            $table->index(['user_id', 'collection']);
            $table->index('mime_type');
            $table->index('is_external');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('media');
    }
};
