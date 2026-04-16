<?php

namespace App\Observers;

use App\Models\User;
use App\Models\UserProfile;

class UserObserver
{
    /**
     * Handle the User "created" event.
     */
    public function created(User $user): void
    {
        // Automatically create a profile if one doesn't exist
        if (! $user->profile()->exists()) {
            UserProfile::create([
                'user_id' => $user->id,
                'country' => 'Nigeria',
            ]);
        }
    }
}
