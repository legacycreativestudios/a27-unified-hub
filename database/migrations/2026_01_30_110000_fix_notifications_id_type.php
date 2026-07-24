<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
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

        // Truncate notifications as the primary key type change is complex with existing data
        // and these are ephemeral system notifications.
        DB::table('notifications')->truncate();

        Schema::table('notifications', function (Blueprint $table) {
            // Drop the old column entirely and recreate it
            $table->dropColumn('id');
        });

        Schema::table('notifications', function (Blueprint $table) {
            $table->uuid('id')->primary();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('notifications', function (Blueprint $table) {
            $table->dropColumn('id');
        });

        Schema::table('notifications', function (Blueprint $table) {
            $table->bigIncrements('id')->primary();
        });
    }
};
