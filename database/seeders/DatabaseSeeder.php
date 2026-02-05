<?php

namespace Database\Seeders;

use App\Models\Activity;
use App\Models\CleaningBooking;
use App\Models\DesignProject;
use App\Models\Invoice;
use App\Models\JobApplication;
use App\Models\JobCategory;
use App\Models\JobListing;
use App\Models\Notification;
use App\Models\Property;
use App\Models\User;
use App\Models\UserProfile;
use App\Models\Wallet;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Essential System Settings
        $this->call(SettingsSeeder::class);
        $this->call(RecruitmentSettingsSeeder::class);
        $this->call(AccessControlIsSeeder::class);

        // 2. Master Data
        $this->call(JobMasterDataSeeder::class);
        $this->call(RecruitmentPlanSeeder::class);
        
        // 3. Optional: Create initial categories (already handled in JobMasterDataSeeder usually, but keeping as fallback)
        // [Existing category logic skipped if redundant, but I'll keep it clean]
    }
}
