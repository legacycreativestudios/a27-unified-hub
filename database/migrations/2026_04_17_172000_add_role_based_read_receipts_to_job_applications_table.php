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
        Schema::table('job_applications', function (Blueprint $table) {
            // Role-based read receipts
            $table->timestamp('admin_viewed_at')->nullable()->after('reviewed_at');
            $table->timestamp('employer_viewed_at')->nullable()->after('admin_viewed_at');
            
            // Add indexes for performance in dashboard queries
            $table->index('admin_viewed_at');
            $table->index('employer_viewed_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('job_applications', function (Blueprint $table) {
            $table->dropIndex(['admin_viewed_at']);
            $table->dropIndex(['employer_viewed_at']);
            $table->dropColumn(['admin_viewed_at', 'employer_viewed_at']);
        });
    }
};
