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
        Schema::table('job_listings', function (Blueprint $table) {
            $indexes = Schema::getIndexListing('job_listings');
            if (!in_array('idx_jobs_optimized_listing', $indexes)) {
                $table->index(['status', 'is_featured', 'created_at'], 'idx_jobs_optimized_listing');
            }
            if (!in_array('job_listings_slug_index', $indexes) && !in_array('slug', $indexes)) {
                $table->index('slug');
            }
        });

        Schema::table('properties', function (Blueprint $table) {
            $indexes = Schema::getIndexListing('properties');
            if (!in_array('idx_props_optimized_listing', $indexes)) {
                $table->index(['status', 'is_featured', 'created_at'], 'idx_props_optimized_listing');
            }
            if (!in_array('properties_slug_index', $indexes) && !in_array('slug', $indexes)) {
                $table->index('slug');
            }
        });

        Schema::table('products', function (Blueprint $table) {
            $indexes = Schema::getIndexListing('products');
            if (!in_array('idx_products_optimized_listing', $indexes)) {
                $table->index(['status', 'created_at'], 'idx_products_optimized_listing');
            }
            if (!in_array('products_slug_index', $indexes) && !in_array('slug', $indexes)) {
                $table->index('slug');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('job_listings', function (Blueprint $table) {
            $table->dropIndex('idx_jobs_optimized_listing');
            $table->dropIndex(['slug']);
        });

        Schema::table('properties', function (Blueprint $table) {
            $table->dropIndex('idx_props_optimized_listing');
            $table->dropIndex(['slug']);
        });

        Schema::table('products', function (Blueprint $table) {
            $table->dropIndex('idx_products_optimized_listing');
            $table->dropIndex(['slug']);
        });
    }
};
