<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class UpgradeApproved extends Notification
{
    use Queueable;

    public function __construct() {}

    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $siteName = \App\Models\Setting::where('key', 'site_name')->value('value') ?? config('app.name');

        return (new MailMessage)
            ->subject("Welcome to the Employer Track on {$siteName}!")
            ->view('emails.account_type_switched', [
                'user' => $notifiable,
                'name' => $notifiable->display_name ?? $notifiable->name,
                'siteName' => $siteName,
                'accountType' => 'company',
                'dashboardUrl' => url('/dashboard'),
            ]);
    }

    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Upgrade Approved',
            'type' => 'upgrade_approved',
            'message' => 'Your account upgrade request has been approved.',
        ];
    }
}
