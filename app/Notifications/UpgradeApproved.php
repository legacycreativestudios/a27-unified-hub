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
        return (new MailMessage)
            ->subject('Account Upgrade Approved')
            ->line('Your request to upgrade to a Company account has been approved.')
            ->line('You now have access to all Employer features on the platform.')
            ->action('Go to Dashboard', url('/dashboard'))
            ->line('Thank you for partnering with us!');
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
