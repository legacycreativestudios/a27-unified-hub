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
        // 1. Update Experience Levels
        if (Schema::hasTable('experience_levels')) {
            Schema::table('experience_levels', function (Blueprint $table) {
                if (! Schema::hasColumn('experience_levels', 'rank')) {
                    $table->integer('rank')->default(0)->after('slug');
                }
            });

            // Seed Rank Values
            DB::table('experience_levels')->where('slug', 'entry')->update(['rank' => 1]);
            DB::table('experience_levels')->where('slug', 'mid')->update(['rank' => 2]);
            DB::table('experience_levels')->where('slug', 'senior')->update(['rank' => 3]);
            DB::table('experience_levels')->where('slug', 'executive')->update(['rank' => 4]);
        }

        // 2. Update Education Levels
        if (Schema::hasTable('education_levels')) {
            Schema::table('education_levels', function (Blueprint $table) {
                if (! Schema::hasColumn('education_levels', 'rank')) {
                    $table->integer('rank')->default(0)->after('slug');
                }
            });

            // Seed Rank Values
            DB::table('education_levels')->where('slug', 'other')->update(['rank' => 0]);
            DB::table('education_levels')->where('slug', 'high_school')->update(['rank' => 1]);
            DB::table('education_levels')->where('slug', 'associate')->update(['rank' => 2]);
            DB::table('education_levels')->where('slug', 'bachelor')->update(['rank' => 3]);
            DB::table('education_levels')->where('slug', 'master')->update(['rank' => 4]);
            DB::table('education_levels')->where('slug', 'doctorate')->update(['rank' => 5]);
        }

        // 3. Add Vetting Fields to Job Applications
        if (Schema::hasTable('job_applications')) {
            Schema::table('job_applications', function (Blueprint $table) {
                if (! Schema::hasColumn('job_applications', 'vetting_score')) {
                    $table->decimal('vetting_score', 5, 2)->nullable()->after('match_score');
                }
                if (! Schema::hasColumn('job_applications', 'vetting_notes')) {
                    $table->json('vetting_notes')->nullable()->after('vetting_score');
                }
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('job_applications', function (Blueprint $table) {
            if (Schema::hasColumn('job_applications', 'vetting_score')) {
                $table->dropColumn('vetting_score');
            }
            if (Schema::hasColumn('job_applications', 'vetting_notes')) {
                $table->dropColumn('vetting_notes');
            }
        });

        Schema::table('experience_levels', function (Blueprint $table) {
            if (Schema::hasColumn('experience_levels', 'rank')) {
                $table->dropColumn('rank');
            }
        });

        Schema::table('education_levels', function (Blueprint $table) {
            if (Schema::hasColumn('education_levels', 'rank')) {
                $table->dropColumn('rank');
            }
        });
    }
};
