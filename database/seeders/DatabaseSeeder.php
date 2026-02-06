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
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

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
        // $this->call(RecruitmentPlanSeeder::class); // Table recruitment_plans was removed by migration

        // 3. Create/Reset Admin User (ONLY if no admin exists)
        if (!User::where('role', 'admin')->exists()) {
            $adminEmail = 'qudusyusuf94@gmail.com';
            $user = User::firstOrCreate(
                ['email' => $adminEmail],
                [
                    'name' => 'Admin User',
                    'password' => Hash::make('password123'),
                    'role' => 'admin',
                    'email_verified_at' => now(),
                ]
            );
            
            // Ensure user profile and wallet exist (if needed by system)
            UserProfile::firstOrCreate(['user_id' => $user->id]);
            
            if (Schema::hasTable('wallets')) {
                Wallet::firstOrCreate(['user_id' => $user->id], ['balance' => 0]);
            }

            Log::info("Seeding: Default Admin user created: {$adminEmail}");
        } else {
            Log::info("Seeding: Admin already exists. Skipping default admin creation.");
        }

        Log::info("Seeding completed. Admin user ensured: {$adminEmail}");
    }
}
