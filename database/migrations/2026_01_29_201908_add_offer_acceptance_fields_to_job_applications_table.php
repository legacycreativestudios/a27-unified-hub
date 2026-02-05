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
            $table->timestamp('accepted_at')->nullable();
            $table->string('signature_name')->nullable();
            $table->text('contract_terms')->nullable();
            $table->decimal('offered_salary', 12, 2)->nullable();
            $table->decimal('commission_amount', 12, 2)->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('job_applications', function (Blueprint $table) {
            $table->dropColumn(['accepted_at', 'signature_name', 'contract_terms', 'offered_salary', 'commission_amount']);
        });
    }
};
