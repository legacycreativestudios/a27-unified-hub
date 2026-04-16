<?php

use App\Models\Setting;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Setting::firstOrCreate(
            ['key' => 'enable_ecommerce'],
            [
                'value' => '1',
                'type' => 'boolean',
                'group' => 'features',
                'label' => 'Ecommerce Marketplace',
                'description' => 'Enable the ecommerce marketplace and shopping module.',
            ]
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Setting::where('key', 'enable_ecommerce')->delete();
    }
};
