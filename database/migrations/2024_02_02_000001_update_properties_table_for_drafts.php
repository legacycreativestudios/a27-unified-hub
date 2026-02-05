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
        Schema::table('properties', function (Blueprint $table) {
            // Add featured_image column
            $table->string('featured_image')->nullable()->after('images');
            
            // Make fields nullable for draft support
            $table->text('description')->nullable()->change();
            $table->string('property_type')->nullable()->change();
            $table->string('listing_type')->nullable()->change();
            $table->decimal('price', 15, 2)->nullable()->change();
            $table->string('address')->nullable()->change();
            $table->string('city')->nullable()->change();
            $table->string('state')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('properties', function (Blueprint $table) {
            $table->dropColumn('featured_image');
            
            // Reverting to NOT NULL might fail if there are null values, 
            // so we keep them as nullable in down or handle with care.
            // For safety in this environment, we omit reverting to NOT NULL.
        });
    }
};
