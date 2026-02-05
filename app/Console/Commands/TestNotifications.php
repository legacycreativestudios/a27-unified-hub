<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\User;
use App\Notifications\SystemNotification;
use App\Notifications\UpgradeApproved;
use App\Notifications\UpgradeRejected;
use App\Notifications\UpgradeRequested;
use App\Notifications\UserInvited;
use App\Notifications\UserRoleUpdated;
use Illuminate\Support\Facades\Notification;

class TestNotifications extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'test:notifications';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Test all notifications to ensure they broadcast correctly';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Starting notification tests...');

        // Create or get a test user
        $user = User::first();

        if (!$user) {
            $this->error('No users found in database to test with.');
            return 1;
        }

        $this->info("Testing with user: {$user->name} ({$user->id})");

        try {
            // 1. SystemNotification
            $this->info('Testing SystemNotification...');
            $user->notify(new SystemNotification('Test System Notification', 'This is a test message', 'info'));
            $this->info('✓ SystemNotification sent');

            // 2. UpgradeApproved
            $this->info('Testing UpgradeApproved...');
            $user->notify(new UpgradeApproved());
            $this->info('✓ UpgradeApproved sent');

            // 3. UpgradeRejected
            $this->info('Testing UpgradeRejected...');
            $user->notify(new UpgradeRejected('Test Reason'));
            $this->info('✓ UpgradeRejected sent');

            // 4. UpgradeRequested
            $this->info('Testing UpgradeRequested...');
            $user->notify(new UpgradeRequested($user));
            $this->info('✓ UpgradeRequested sent');

            // 5. UserInvited
            $this->info('Testing UserInvited...');
            $user->notify(new UserInvited('http://example.com/reset'));
            $this->info('✓ UserInvited sent');

            // 6. UserRoleUpdated
            $this->info('Testing UserRoleUpdated...');
            $user->notify(new UserRoleUpdated('admin'));
            $this->info('✓ UserRoleUpdated sent');

            $this->info('All notifications tested successfully! Check Reverb console or frontend to see if they arrived.');

        } catch (\Exception $e) {
            $this->error('Error sending notification: ' . $e->getMessage());
            $this->error($e->getTraceAsString());
            return 1;
        }

        return 0;
    }
}
