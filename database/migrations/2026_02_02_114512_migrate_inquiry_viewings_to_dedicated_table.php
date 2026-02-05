<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Migrate data
        $inquiriesWithViewings = DB::table('property_inquiries')
            ->whereNotNull('viewing_date')
            ->get();

        foreach ($inquiriesWithViewings as $inquiry) {
            $viewingDate = Carbon\Carbon::parse($inquiry->viewing_date);
            
            DB::table('property_viewings')->insert([
                'property_id' => $inquiry->property_id,
                'user_id' => $inquiry->user_id,
                'preferred_date' => $viewingDate->toDateString(),
                'preferred_time' => $viewingDate->toTimeString(),
                'user_notes' => $inquiry->message,
                'status' => 'requested',
                'created_at' => $inquiry->created_at,
                'updated_at' => $inquiry->updated_at,
            ]);
        }

        // 2. Drop the redundant column
        Schema::table('property_inquiries', function (Blueprint $table) {
            $table->dropColumn('viewing_date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('property_inquiries', function (Blueprint $table) {
            $table->dateTime('viewing_date')->nullable();
        });
    }
};
