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
        $setting = \App\Models\Setting::where('key', 'allowed_file_types')->first();
        if ($setting) {
            $setting->update([
                'value' => 'image/png,image/jpeg,image/gif,image/webp,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/csv',
                'description' => 'Standard list of allowed MIME types for media uploads.'
            ]);
        }
    }

    public function down(): void
    {
        // No easy way to rollback to a potentially broken state safely
    }
};
