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
        // 1. Rebalance existing weights (Ensure total is 100 when adding industry)
        \App\Models\RecruitmentSetting::where('key', 'vetting_weight_education')->update(['value' => '25']);
        \App\Models\RecruitmentSetting::where('key', 'vetting_weight_skills')->update(['value' => '25']);

        // 2. Add New Industry Weight Setting
        \App\Models\RecruitmentSetting::updateOrCreate(
            ['key' => 'vetting_weight_industry'],
            [
                'value' => '20',
                'type' => 'integer',
                'group' => 'vetting',
                'label' => 'Industry Weight (%)',
                'description' => 'Percentage assigned to professional industry/sector match.',
            ]
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        \App\Models\RecruitmentSetting::where('key', 'vetting_weight_industry')->delete();
        \App\Models\RecruitmentSetting::where('key', 'vetting_weight_education')->update(['value' => '40']);
        \App\Models\RecruitmentSetting::where('key', 'vetting_weight_skills')->update(['value' => '30']);
    }
};
