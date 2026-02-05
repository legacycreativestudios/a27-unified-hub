<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
use App\Models\Property;
use Illuminate\Support\Str;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Add slug column as nullable
        Schema::table('properties', function (Blueprint $table) {
            $table->string('slug')->nullable()->after('title');
        });

        // 2. Generate and assign unique slugs
        $properties = DB::table('properties')->get();
        foreach ($properties as $property) {
            $slug = Str::slug($property->title);
            $originalSlug = $slug;
            $count = 1;

            while (DB::table('properties')->where('slug', $slug)->where('id', '!=', $property->id)->exists()) {
                $slug = $originalSlug . '-' . $count++;
            }

            DB::table('properties')->where('id', $property->id)->update(['slug' => $slug]);
        }
        
        // 3. Add unique constraint and make non-nullable
        Schema::table('properties', function (Blueprint $table) {
            $table->unique('slug');
            $table->string('slug')->nullable(false)->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('properties', function (Blueprint $table) {
            $table->dropColumn('slug');
        });
    }
};
