<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class AccountTypeSwitched extends Notification implements ShouldQueue
{
    use Queueable;

    public $newAccountType;

    public function __construct(string $newAccountType)
    {
        $this->newAccountType = $newAccountType;
    }

    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $siteName = \App\Models\Setting::where('key', 'site_name')->value('value') ?? config('app.name');
        
        $trackName = $this->newAccountType === 'company' ? 'Employer' : 'Candidate';

        return (new MailMessage)
            ->subject("Welcome to the {$trackName} Track on {$siteName}!")
            ->view('emails.account_type_switched', [
                'user' => $notifiable,
                'name' => $notifiable->display_name ?? $notifiable->name,
                'siteName' => $siteName,
                'accountType' => $this->newAccountType,
                'dashboardUrl' => url('/dashboard'),
            ]);
    }

    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Account Type Switched',
            'type' => 'account_switched',
            'message' => "Your account has been switched to the {$this->newAccountType} track.",
        ];
    }
}
