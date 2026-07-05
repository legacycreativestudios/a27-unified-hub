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
        if (Schema::hasColumn('job_listings', 'job_industry_id')) {
            Schema::table('job_listings', function (Blueprint $table) {
                try { $table->dropForeign(['job_industry_id']); } catch (\Exception $e) {}
                $table->dropColumn('job_industry_id');
            });
        }

        if (Schema::hasColumn('resumes', 'job_industry_id')) {
            Schema::table('resumes', function (Blueprint $table) {
                try { $table->dropForeign(['job_industry_id']); } catch (\Exception $e) {}
                $table->dropColumn('job_industry_id');
            });
        }

        if (Schema::hasColumn('job_roles', 'industry_id')) {
            Schema::table('job_roles', function (Blueprint $table) {
                try { $table->dropForeign(['industry_id']); } catch (\Exception $e) {}
                $table->dropColumn('industry_id');
            });
        }

        Schema::dropIfExists('job_industries');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::create('job_industries', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('icon')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            
            $table->foreignId('industry_id')->nullable()->constrained('job_industries')->nullOnDelete();
        });

        Schema::table('job_listings', function (Blueprint $table) {
            $table->foreignId('job_industry_id')->nullable()->after('employer_id')->constrained('job_industries')->nullOnDelete();
        });

        Schema::table('resumes', function (Blueprint $table) {
            $table->foreignId('job_industry_id')->nullable()->after('user_id')->constrained('job_industries')->nullOnDelete();
        });
    }
};
