<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('notifications', function (Blueprint $table) {
            // Drop foreign key first if it exists (laravel standard constraint naming)
            $table->dropForeign(['user_id']); 
            
            // Rename to standard polymorphic ID
            $table->renameColumn('user_id', 'notifiable_id');
        });

        Schema::table('notifications', function (Blueprint $table) {
            // Add the type column
            $table->string('notifiable_type')->after('notifiable_id');
            // Re-add index for polymorphic lookup
            $table->index(['notifiable_type', 'notifiable_id']);
        });

        // Migrate existing data: assume all existing notifications belong to User model
        DB::table('notifications')->update([
            'notifiable_type' => 'App\\Models\\User'
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('notifications', function (Blueprint $table) {
            $table->dropIndex(['notifiable_type', 'notifiable_id']);
            $table->dropColumn('notifiable_type');
            $table->renameColumn('notifiable_id', 'user_id');
        });
        
        Schema::table('notifications', function (Blueprint $table) {
             $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
        });
    }
};
