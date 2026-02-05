<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Adds organization-specific fields to user_profiles table for company accounts.
     */
    public function up(): void
    {
        Schema::table('user_profiles', function (Blueprint $table) {
            // Organization-specific fields
            $table->string('company_size')->nullable()->after('company_registration'); // 1-10, 11-50, 51-200, 200+
            $table->string('industry')->nullable()->after('company_size');
            $table->string('company_logo')->nullable()->after('industry');
            $table->text('company_description')->nullable()->after('company_logo');
            $table->string('company_website')->nullable()->after('company_description');
            
            // Contact information
            $table->string('contact_person')->nullable()->after('company_website');
            $table->string('contact_phone')->nullable()->after('contact_person');
            
            // Billing information for organizations
            $table->string('billing_email')->nullable()->after('contact_phone');
            $table->text('billing_address')->nullable()->after('billing_email');
            $table->string('tax_id')->nullable()->after('billing_address'); // TIN for Nigerian businesses
            
            // Index for filtering
            $table->index('industry');
            $table->index('company_size');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('user_profiles', function (Blueprint $table) {
            $table->dropIndex(['industry']);
            $table->dropIndex(['company_size']);
            
            $table->dropColumn([
                'company_size',
                'industry',
                'company_logo',
                'company_description',
                'company_website',
                'contact_person',
                'contact_phone',
                'billing_email',
                'billing_address',
                'tax_id',
            ]);
        });
    }
};
