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
        // 1. Create Benefits Table (Master Data)
        Schema::create('job_benefits', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('icon')->nullable();
            $table->boolean('is_active')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });

        // 2. Create Job Categories Pivot
        Schema::create('job_listing_categories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('job_listing_id')->constrained('job_listings')->onDelete('cascade');
            $table->foreignId('job_category_id')->constrained('job_categories')->onDelete('cascade');
            $table->timestamps();
        });

        // 3. Create Job Benefits Pivot
        Schema::create('job_listing_benefits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('job_listing_id')->constrained('job_listings')->onDelete('cascade');
            $table->foreignId('job_benefit_id')->constrained('job_benefits')->onDelete('cascade');
            $table->timestamps();
        });

        // 4. Migrate existing categories
        $jobs = DB::table('job_listings')->whereNotNull('category_id')->get();
        foreach ($jobs as $job) {
            DB::table('job_listing_categories')->insert([
                'job_listing_id' => $job->id,
                'job_category_id' => $job->category_id,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // 5. Drop old column
        Schema::table('job_listings', function (Blueprint $table) {
            if (config('database.default') !== 'sqlite') {
                $table->dropForeign(['category_id']);
            }
        });

        Schema::table('job_listings', function (Blueprint $table) {
            if (config('database.default') !== 'sqlite') {
                $table->dropColumn('category_id');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('job_listings', function (Blueprint $table) {
            $table->unsignedBigInteger('category_id')->nullable();
            $table->foreign('category_id')->references('id')->on('job_categories');
        });

        // Restore first category (lossy)
        $pivots = DB::table('job_listing_categories')->get();
        foreach ($pivots as $pivot) {
            DB::table('job_listings')
                ->where('id', $pivot->job_listing_id)
                ->update(['category_id' => $pivot->job_category_id]);
        }

        Schema::dropIfExists('job_listing_benefits');
        Schema::dropIfExists('job_listing_categories');
        Schema::dropIfExists('job_benefits');
    }
};
