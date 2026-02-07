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
        if (DB::getDriverName() === 'sqlite') {
            return;
        }

        // For MySQL, we use DB::statement for ENUM updates
        DB::statement("ALTER TABLE job_listings MODIFY COLUMN status ENUM('draft', 'active', 'closed', 'pending', 'rejected') NOT NULL DEFAULT 'draft'");
        DB::statement("ALTER TABLE properties MODIFY COLUMN status ENUM('draft', 'available', 'under_offer', 'sold', 'rented', 'unavailable', 'pending', 'rejected') NOT NULL DEFAULT 'draft'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("ALTER TABLE job_listings MODIFY COLUMN status ENUM('draft', 'active', 'closed') NOT NULL DEFAULT 'draft'");
        DB::statement("ALTER TABLE properties MODIFY COLUMN status ENUM('draft', 'available', 'under_offer', 'sold', 'rented', 'unavailable') NOT NULL DEFAULT 'draft'");
    }
};
