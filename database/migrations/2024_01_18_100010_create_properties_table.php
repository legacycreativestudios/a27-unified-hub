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
        Schema::create('properties', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agent_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('owner_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('title');
            $table->text('description');
            $table->enum('property_type', ['apartment', 'house', 'duplex', 'land', 'commercial', 'office'])->default('apartment');
            $table->enum('listing_type', ['sale', 'rent', 'short_let'])->default('rent');
            $table->decimal('price', 15, 2);
            $table->string('price_period')->nullable(); // per_month, per_year, per_night
            $table->integer('bedrooms')->nullable();
            $table->integer('bathrooms')->nullable();
            $table->integer('toilets')->nullable();
            $table->decimal('area_sqm', 10, 2)->nullable();
            $table->string('address');
            $table->string('city');
            $table->string('state');
            $table->string('country')->default('Nigeria');
            $table->decimal('latitude', 10, 8)->nullable();
            $table->decimal('longitude', 11, 8)->nullable();
            $table->json('images')->nullable(); // Array of image URLs
            $table->json('features')->nullable(); // parking, gym, pool, etc.
            $table->boolean('is_furnished')->default(false);
            $table->boolean('is_serviced')->default(false);
            $table->boolean('is_featured')->default(false);
            $table->enum('status', ['draft', 'available', 'under_offer', 'sold', 'rented', 'unavailable'])->default('draft');
            $table->integer('views_count')->default(0);
            $table->timestamps();

            $table->index(['agent_id', 'status']);
            $table->index(['property_type', 'listing_type', 'status']);
            $table->index(['city', 'status']);
            $table->index(['price', 'status']);
            $table->index('is_featured');
            if (config('database.default') !== 'sqlite') {
                $table->fullText(['title', 'description', 'address']);
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('properties');
    }
};
