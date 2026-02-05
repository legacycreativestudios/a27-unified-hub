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
            $table->index('status', 'idx_props_status');
            $table->index('listing_type', 'idx_props_type');
            $table->index('city', 'idx_props_city');
            $table->index('is_featured', 'idx_props_featured');
        });

        Schema::table('property_inquiries', function (Blueprint $table) {
            $table->index('user_id', 'idx_inq_user');
            $table->index('status', 'idx_inq_status');
        });

        Schema::table('property_viewings', function (Blueprint $table) {
            $table->index('user_id', 'idx_view_user');
            $table->index('status', 'idx_view_status');
            $table->index('confirmed_date', 'idx_view_date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('properties', function (Blueprint $table) {
            $table->dropIndex('idx_props_status');
            $table->dropIndex('idx_props_type');
            $table->dropIndex('idx_props_city');
            $table->dropIndex('idx_props_featured');
        });

        Schema::table('property_inquiries', function (Blueprint $table) {
            $table->dropIndex('idx_inq_user');
            $table->dropIndex('idx_inq_status');
        });

        Schema::table('property_viewings', function (Blueprint $table) {
            $table->dropIndex('idx_view_user');
            $table->dropIndex('idx_view_status');
            $table->dropIndex('idx_view_date');
        });
    }
};
