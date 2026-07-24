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
        Schema::table('resumes', function (Blueprint $table) {
            if (! Schema::hasColumn('resumes', 'phone')) {
                $table->string('phone')->nullable();
            }
            if (! Schema::hasColumn('resumes', 'city')) {
                $table->string('city')->nullable();
            }
            if (! Schema::hasColumn('resumes', 'state')) {
                $table->string('state')->nullable();
            }
            if (! Schema::hasColumn('resumes', 'preferred_locations')) {
                $table->json('preferred_locations')->nullable();
            }
            if (! Schema::hasColumn('resumes', 'willing_to_relocate')) {
                $table->boolean('willing_to_relocate')->default(false);
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('resumes', function (Blueprint $table) {
            $table->dropColumn(['phone', 'city', 'state', 'preferred_locations', 'willing_to_relocate']);
        });
    }
};
